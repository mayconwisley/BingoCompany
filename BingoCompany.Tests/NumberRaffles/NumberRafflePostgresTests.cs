using BingoCompany.Application.Interfaces;
using BingoCompany.Application.NumberRaffles;
using BingoCompany.Domain.Entities;
using BingoCompany.Domain.NumberRaffles;
using BingoCompany.Infrastructure.Persistence;
using BingoCompany.Infrastructure.Persistence.Repositories;
using Microsoft.EntityFrameworkCore;

namespace BingoCompany.Tests.NumberRaffles;

[Trait("Category", "PostgreSQL")]
public sealed class NumberRafflePostgresTests(NumberRafflePostgresFixture database) : IClassFixture<NumberRafflePostgresFixture>
{
	private static readonly DateTimeOffset Now = DateTimeOffset.UnixEpoch;

	[PostgresFact]
	public async Task Migrations_preserve_existing_bingo_and_match_the_model()
	{
		await using var db = database.CreateContext();
		var bingoId = database.ExistingBingoId;
		await db.Database.MigrateAsync();
		Assert.True(await db.Events.AsNoTracking().AnyAsync(e => e.Id == bingoId));
		Assert.False(db.Database.HasPendingModelChanges());
		Assert.Contains("20261209011843_AddNumberRaffles", await db.Database.GetAppliedMigrationsAsync());
		var previousRaffle = await db.Set<NumberRaffle>().AsNoTracking().SingleAsync(raffle => raffle.Id == database.ExistingRaffleId);
		Assert.Equal(2, previousRaffle.LastAuditSequence);
		Assert.Equal(1, previousRaffle.NumbersPerParticipant);
		Assert.NotEqual(Guid.Empty, (await db.Set<RaffleTicket>().AsNoTracking().SingleAsync(ticket => ticket.RaffleId == previousRaffle.Id)).ParticipantId);
		Assert.Single(await db.Set<RafflePrize>().Where(prize => prize.RaffleId == previousRaffle.Id).ToArrayAsync());
		var previousAudit = await new NumberRaffleRepository(db).GetAudit(previousRaffle.PublicCode, 1, 50, default);
		Assert.Equal(new[] { 1, 2 }, previousAudit.Select(entry => entry.Sequence));
		await Service(db).Execute(previousRaffle.PublicCode, previousRaffle.CompanyId, Guid.NewGuid(), "cancel", default, 0, default, "Teste de continuação da sequência", default);
		Assert.Equal(new[] { 1, 2, 3 }, (await new NumberRaffleRepository(db).GetAudit(previousRaffle.PublicCode, 1, 50, default)).Select(entry => entry.Sequence));
	}

	[PostgresFact]
	public async Task Concurrent_registration_never_duplicates_numbers_and_recovers_the_same_ticket()
	{
		var setup = await CreateRaffle(1, 24, 24);
		var assignments = await Task.WhenAll(setup.AccountIds.Select(account => Join(setup.Code, account)));
		Assert.Equal(24, assignments.Select(ticket => ticket!.Number).Distinct().Count());
		Assert.All(assignments, ticket => Assert.InRange(ticket!.Number, 1, 24));
		var repeated = await Task.WhenAll(Enumerable.Range(0, 12).Select(_ => Join(setup.Code, setup.AccountIds[0])));
		Assert.Single(repeated.Select(ticket => ticket!.Number).Distinct());
		await using var db = database.CreateContext();
		Assert.Equal(24, await db.Set<RaffleTicket>().CountAsync(ticket => ticket.RaffleId == setup.Id));
		Assert.Equal(24, await db.Set<RaffleAuditEntry>().CountAsync(entry => entry.RaffleId == setup.Id && entry.Action == "NumberAssigned"));
		var audit = await new NumberRaffleRepository(db).GetAudit(setup.Code, 1, 50, default);
		Assert.Equal(Enumerable.Range(1, audit.Count), audit.Select(entry => entry.Sequence));
	}

	[PostgresFact]
	public async Task Concurrent_draws_are_idempotent_and_stale_operators_cannot_advance()
	{
		var setup = await CreateRaffle(100, 110, 3, ["TV", "Bicicleta"]);
		foreach (var account in setup.AccountIds) await Join(setup.Code, account);
		await Execute(setup, "close"); await Execute(setup, "start");
		var request = Guid.NewGuid();
		var responses = await Task.WhenAll(Enumerable.Range(0, 8).Select(_ => Execute(setup, "draw", request, 1)));
		var first = responses[0]!.Extractions.Single();
		Assert.All(responses, result => Assert.Equal(first.Id, Assert.Single(result!.Extractions).Id));
		Assert.Null(first.WinnerName); Assert.Null(responses[0]!.VerificationPayload);
		await Execute(setup, "reveal", extractionId: first.Id);
		var attempts = await Task.WhenAll(Enumerable.Range(0, 8).Select(async _ =>
		{
			try { return await Execute(setup, "draw", Guid.NewGuid(), 2); }
			catch (InvalidOperationException) { return null; }
		}));
		var success = Assert.Single(attempts, result => result is not null)!;
		Assert.Equal(2, success.Extractions.Count);
		Assert.Equal(2, success.Extractions.Select(extraction => extraction.Number).Distinct().Count());
		await Execute(setup, "reveal", extractionId: success.Extractions.Last().Id);
		await using var db = database.CreateContext();
		var state = await Service(db).Get(setup.Code, default);
		Assert.Equal(NumberRaffleStatus.Finished, state!.Status);
		Assert.All(state.Extractions, extraction => Assert.NotNull(extraction.WinnerName));
		Assert.Equal(new RaffleCommitment().Hash(state.VerificationPayload!), state.SequenceHash);
		Assert.Equal(2, await db.Set<RaffleAuditEntry>().CountAsync(entry => entry.RaffleId == setup.Id && entry.Action == "NumberDrawn"));
		var audit = (await new NumberRaffleRepository(db).GetAudit(setup.Code, 1, 50, default)).ToArray();
		Assert.Equal("WinnerRevealed", audit[^2].Action);
		Assert.Equal("Finished", audit[^1].Action);
	}

	[PostgresFact]
	public async Task Closing_and_registration_share_the_same_lock_and_freeze_exact_eligibility()
	{
		var setup = await CreateRaffle(1, 10, 3);
		await Join(setup.Code, setup.AccountIds[0]);
		var joining = TryJoin();
		var closing = Execute(setup, "close");
		await Task.WhenAll(joining, closing);
		await using var db = database.CreateContext();
		var raffle = await db.Set<NumberRaffle>().Include(r => r.Tickets).SingleAsync(r => r.Id == setup.Id);
		Assert.Equal(NumberRaffleStatus.Closed, raffle.Status);
		Assert.Equal(raffle.Tickets.Select(ticket => ticket.Number).Order(), raffle.DrawSequence.Order());
		Assert.Equal(raffle.Tickets.Count, (await Service(db).Get(setup.Code, default))!.AssignedCount);
		await Assert.ThrowsAsync<InvalidOperationException>(() => Join(setup.Code, setup.AccountIds[2]));

		async Task TryJoin()
		{
			try { await Join(setup.Code, setup.AccountIds[1]); }
			catch (InvalidOperationException) { }
		}
	}

	[PostgresFact]
	public async Task Foreign_company_cannot_mutate_raffle_and_failed_changes_are_rolled_back()
	{
		var setup = await CreateRaffle(1, 10, 1);
		await using var db = database.CreateContext();
		var denied = await Service(db).Execute(setup.Code, Guid.NewGuid(), setup.ActorId, "cancel", default, 0, default, "Tentativa externa", default);
		Assert.Null(denied);
		var repository = new NumberRaffleRepository(db);
		await Assert.ThrowsAsync<InvalidOperationException>(() => repository.Update<object>(setup.Code, setup.CompanyId, raffle =>
		{
			raffle.Cancel(setup.ActorId, "Não deve persistir", Now);
			throw new InvalidOperationException("Falha simulada antes do commit.");
		}, default));
		await using var read = database.CreateContext();
		Assert.Equal(NumberRaffleStatus.RegistrationOpen, (await Service(read).Get(setup.Code, default))!.Status);
		Assert.False(await read.Set<RaffleAuditEntry>().AnyAsync(entry => entry.RaffleId == setup.Id && entry.Action == "Cancelled"));
	}

	[PostgresFact]
	public async Task Multiple_digital_and_printed_numbers_prize_edits_and_receipts_are_persisted_safely()
	{
		var setup = await CreateRaffle(1, 30, 2, ["A", "B"]);
		await using (var db = database.CreateContext())
		{
			await Service(db).Configure(setup.Code, setup.CompanyId, setup.ActorId, new("Festa", 3, false, [new(1, "B"), new(2, "A")], 0), default);
		}
		var batches = await Task.WhenAll(Enumerable.Range(0, 8).Select(_ => Join(setup.Code, setup.AccountIds[0])));
		Assert.All(batches, batch => Assert.Equal(3, batch!.Numbers!.Length));
		await Join(setup.Code, setup.AccountIds[1]);
		var request = new IssuePrintedRaffleNumbers(Guid.NewGuid(), "Participante sem celular", 2);
		await using (var db = database.CreateContext())
		{
			var service = Service(db);
			var printed = await service.IssuePrinted(setup.Code, setup.CompanyId, setup.ActorId, request, default);
			Assert.Equal(2, printed!.Count);
			var repeated = await service.IssuePrinted(setup.Code, setup.CompanyId, setup.ActorId, request, default);
			Assert.Equal(printed.Select(ticket => ticket.TicketId), repeated!.Select(ticket => ticket.TicketId));
			Assert.Null(await service.IssuePrinted(setup.Code, Guid.NewGuid(), setup.ActorId, request, default));
			Assert.Empty(await service.IssuedTickets(setup.Code, Guid.NewGuid(), null, 1, default));
			Assert.Equal(8, (await service.IssuedTickets(setup.Code, setup.CompanyId, null, 1, default)).Count);
			var participation = await service.GetTicket(setup.Code, setup.AccountIds[0], default);
			Assert.Equal(batches[0]!.Numbers, participation!.Numbers);
			Assert.Equal(batches[0]!.Number, participation.Number);
			Assert.Equal(3, (await service.Mine(setup.AccountIds[0], 1, default)).Single().Numbers!.Length);
			var view = await service.Get(setup.Code, default);
			Assert.Equal(3, view!.NumbersPerParticipant);
			Assert.Equal(3, view.ParticipantCount);
			Assert.Equal(new[] { "B", "A" }, view.Prizes);
		}
		await Execute(setup, "close");
		await using (var db = database.CreateContext())
		{
			await Assert.ThrowsAsync<InvalidOperationException>(() => Service(db).IssuePrinted(setup.Code, setup.CompanyId, setup.ActorId, new(Guid.NewGuid(), "Late", 1), default));
		}
	}

	[PostgresFact]
	public async Task Printed_generation_registration_and_inventory_are_persisted_under_the_same_lock()
	{
		var setup = await CreateRaffle(1, 10, 1);
		var requestId = Guid.NewGuid();
		await using var db = database.CreateContext();
		var service = Service(db);
		var generated = await service.GeneratePrinted(setup.Code, setup.CompanyId, setup.ActorId, new(requestId, 3), default);
		Assert.Equal(3, generated!.Count);
		Assert.Equal(0, (await service.Get(setup.Code, default))!.AssignedCount);
		var retry = await service.GeneratePrinted(setup.Code, setup.CompanyId, setup.ActorId, new(requestId, 3), default);
		Assert.Equal(generated.Select(item => item.Id), retry!.Select(item => item.Id));
		var inventory = await service.PrintedNumbers(setup.Code, setup.CompanyId, requestId, null, 1, default);
		Assert.Equal(3, inventory.Count);
		Assert.All(inventory, item => Assert.Null(item.RegisteredAt));
		Assert.Empty(await service.PrintedNumbers(setup.Code, Guid.NewGuid(), null, null, 1, default));
		Assert.Null(await service.GeneratePrinted(setup.Code, Guid.NewGuid(), setup.ActorId, new(Guid.NewGuid(), 1), default));
		var paper = inventory.First();
		var active = await service.RegisterPrinted(setup.Code, setup.CompanyId, setup.ActorId, new(paper.QrCodeValue, "Presencial"), default);
		Assert.Equal(paper.Number, active!.Number);
		var reloaded = await service.PrintedNumbers(setup.Code, setup.CompanyId, null, active.ParticipantId, 1, default);
		Assert.Equal("Presencial", Assert.Single(reloaded).ParticipantName);
		Assert.NotNull(Assert.Single(reloaded).RegisteredAt);
		Assert.Equal(paper.Code, Assert.Single(await service.IssuedTickets(setup.Code, setup.CompanyId, null, 1, default)).PrintedCode);
		await service.Execute(setup.Code, setup.CompanyId, setup.ActorId, "close", default, 0, default, null, default);
		var snapshot = (await service.Get(setup.Code, default))!.SnapshotPayload;
		Assert.Contains($"\"eligibleNumbers\":[{paper.Number}]", snapshot!);
		await Assert.ThrowsAsync<InvalidOperationException>(() => service.RegisterPrinted(setup.Code, setup.CompanyId, setup.ActorId, new(inventory.Last().Code, "Tarde"), default));
	}

	[PostgresFact]
	public async Task Concurrent_begin_freezes_and_starts_atomically_once()
	{
		var setup = await CreateRaffle(1, 10, 1);
		await Assert.ThrowsAsync<InvalidOperationException>(() => Execute(setup, "begin"));
		await Join(setup.Code, setup.AccountIds[0]);
		var results = await Task.WhenAll(Enumerable.Range(0, 5).Select(_ => Execute(setup, "begin")));
		Assert.All(results, item => Assert.Equal(NumberRaffleStatus.Drawing, item!.Status));
		Assert.Single(results.Select(item => item!.SequenceHash).Distinct());
		await using var db = database.CreateContext();
		Assert.Equal(1, await db.Set<RaffleAuditEntry>().CountAsync(item => item.RaffleId == setup.Id && item.Action == "RegistrationClosed"));
		Assert.Equal(1, await db.Set<RaffleAuditEntry>().CountAsync(item => item.RaffleId == setup.Id && item.Action == "Started"));
	}

	private async Task<TestRaffle> CreateRaffle(int minimum, int maximum, int participants, string[]? prizes = null)
	{
		await using var db = database.CreateContext();
		var company = new Company("Empresa de teste"); var actorId = Guid.NewGuid();
		var accounts = Enumerable.Range(0, participants).Select(index => new ParticipantAccount($"Participante {index}", $"{Guid.NewGuid():N}@example.invalid", "hash de teste")).ToArray();
		db.Companies.Add(company); db.ParticipantAccounts.AddRange(accounts); await db.SaveChangesAsync();
		var raffle = await Service(db).Create(company.Id, actorId, new("Sorteio de integração", minimum, maximum, prizes ?? ["Prêmio"]), default);
		return new TestRaffle(raffle.Id, company.Id, actorId, raffle.PublicCode, accounts.Select(account => account.Id).ToArray());
	}
	private async Task<MyRaffleNumber?> Join(string code, Guid accountId)
	{
		await using var db = database.CreateContext();
		return await Service(db).Join(code, accountId, default);
	}
	private async Task<RaffleView?> Execute(TestRaffle raffle, string action, Guid requestId = default, int position = 0, Guid extractionId = default)
	{
		await using var db = database.CreateContext();
		return await Service(db).Execute(raffle.Code, raffle.CompanyId, raffle.ActorId, action, requestId, position, extractionId, null, default);
	}
	private static NumberRaffleService Service(BingoDbContext db) => new(new NumberRaffleRepository(db), new CommitCheckingNotifier(db), TimeProvider.System, new RaffleCommitment());
	private sealed record TestRaffle(Guid Id, Guid CompanyId, Guid ActorId, string Code, Guid[] AccountIds);
	private sealed class CommitCheckingNotifier(BingoDbContext db) : INumberRaffleNotifier
	{
		public Task Changed(Guid raffleId, CancellationToken cancellationToken)
		{
			Assert.Null(db.Database.CurrentTransaction);
			Assert.False(db.ChangeTracker.HasChanges());
			return Task.CompletedTask;
		}
	}
}
