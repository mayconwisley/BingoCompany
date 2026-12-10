using System.Text.Json;
using BingoCompany.Application.Interfaces;
using BingoCompany.Application.NumberRaffles;
using BingoCompany.Domain.Entities;
using BingoCompany.Domain.NumberRaffles;
using BingoCompany.Domain.Repositories;

namespace BingoCompany.Tests.NumberRaffles;

public sealed class NumberRaffleServiceTests
{
	[Fact]
	public async Task Complete_flow_protects_identity_and_sequence_and_notifies_only_after_save()
	{
		var repo = new MemoryRepository();
		var notifier = new RecordingNotifier(repo);
		var service = new NumberRaffleService(repo, notifier, TimeProvider.System, new RaffleCommitment());
		var companyId = Guid.NewGuid();
		var actor = Guid.NewGuid();
		var created = await service.Create(companyId, actor, new("Festa", 1, 10, ["TV"]), default);
		var account = new ParticipantAccount("Ana", "private@example.invalid", "secret");
		repo.Accounts.Add(account);
		var joined = await service.Join(created.PublicCode, account.Id, default);
		Assert.Equal(joined!.Number, (await service.Join(created.PublicCode, account.Id, default))!.Number);
		Assert.Single(repo.Raffle!.Tickets);
		Assert.Null(await service.Execute(created.PublicCode, Guid.NewGuid(), actor, "close", default, 0, default, null, default));
		var closed = await service.Execute(created.PublicCode, companyId, actor, "close", default, 0, default, null, default);
		Assert.Null(closed!.VerificationPayload);
		await service.Execute(created.PublicCode, companyId, actor, "start", default, 0, default, null, default);
		var drawn = await service.Execute(created.PublicCode, companyId, actor, "draw", Guid.NewGuid(), 1, default, null, default);
		Assert.Null(drawn!.Extractions.Single().WinnerName);
		var json = JsonSerializer.Serialize(drawn);
		Assert.DoesNotContain(account.Email, json);
		Assert.DoesNotContain(account.Id.ToString(), json);
		Assert.DoesNotContain("Ana", json);
		Assert.DoesNotContain(repo.Raffle.VerificationSecret!, json);
		var revealed = await service.Execute(created.PublicCode, companyId, actor, "reveal", default, 0, drawn.Extractions.Single().Id, null, default);
		Assert.Equal("Ana", revealed!.Extractions.Single().WinnerName);
		Assert.NotNull(revealed.VerificationPayload);
		Assert.Equal(NumberRaffleStatus.Finished, revealed.Status);
		Assert.Equal(joined.Number, (await service.GetTicket(created.PublicCode, account.Id, default))!.Number);
		Assert.Null(await service.GetTicket(created.PublicCode, Guid.NewGuid(), default));
		Assert.True(notifier.Calls > 0);
	}
	[Fact]
	public async Task Begin_freezes_eligibility_and_starts_once_and_rejects_missing_participants()
	{
		var repo = new MemoryRepository();
		var service = new NumberRaffleService(repo, new RecordingNotifier(repo), TimeProvider.System, new RaffleCommitment());
		var company = Guid.NewGuid(); var actor = Guid.NewGuid();
		var created = await service.Create(company, actor, new("Festa", 1, 10, ["TV"]), default);
		await Assert.ThrowsAsync<InvalidOperationException>(() => service.Execute(created.PublicCode, company, actor, "begin", default, 0, default, null, default));
		Assert.Equal(NumberRaffleStatus.RegistrationOpen, repo.Raffle!.Status);
		Assert.Null(repo.Raffle.SnapshotHash);
		var account = new ParticipantAccount("Ana", "test@example.invalid", "hash"); repo.Accounts.Add(account);
		await service.Join(created.PublicCode, account.Id, default);
		var started = await service.Execute(created.PublicCode, company, actor, "begin", default, 0, default, null, default);
		Assert.Equal(NumberRaffleStatus.Drawing, started!.Status);
		Assert.NotNull(started.SequenceHash);
		var hash = started.SequenceHash;
		await service.Execute(created.PublicCode, company, actor, "begin", default, 0, default, null, default);
		Assert.Equal(hash, repo.Raffle.SequenceHash);
		Assert.Single(repo.Raffle.Audit, item => item.Action == "RegistrationClosed");
		Assert.Single(repo.Raffle.Audit, item => item.Action == "Started");
	}

	private sealed class RecordingNotifier(MemoryRepository repository) : INumberRaffleNotifier
	{
		public int Calls { get; private set; }
		public Task Changed(Guid raffleId, CancellationToken cancellationToken)
		{
			Assert.True(repository.Saved);
			Calls++;
			return Task.CompletedTask;
		}
	}
	private sealed class MemoryRepository : INumberRaffleRepository
	{
		public NumberRaffle? Raffle { get; private set; }
		public List<ParticipantAccount> Accounts { get; } = [];
		public bool Saved { get; private set; }
		public Task Add(NumberRaffle raffle, CancellationToken cancellationToken)
		{
			Raffle = raffle;
			Saved = true;
			return Task.CompletedTask;
		}
		public Task<RafflePublicState?> ReadPublic(string code, CancellationToken cancellationToken) => throw new NotSupportedException();
		public Task<RaffleParticipation?> ReadTicket(string code, Guid accountId, CancellationToken cancellationToken)
		{
			var ticket = Raffle?.Tickets.FirstOrDefault(t => t.AccountId == accountId);
			return Task.FromResult(Raffle is not null && Raffle.PublicCode == code && ticket is not null ? new RaffleParticipation(code, Raffle.Name, ticket.Number, ticket.AssignedAt, Raffle.Status) : null);
		}
		public Task<IReadOnlyCollection<RaffleIssuedTicket>> ReadIssuedTickets(string code, Guid companyId, Guid? participantId, int page, CancellationToken cancellationToken) => Task.FromResult<IReadOnlyCollection<RaffleIssuedTicket>>([]);
		public Task<IReadOnlyCollection<RafflePrintedNumberView>> ReadPrintedNumbers(string code, Guid companyId, Guid? batchId, Guid? participantId, int page, CancellationToken cancellationToken) => Task.FromResult<IReadOnlyCollection<RafflePrintedNumberView>>([]);
		public Task<ParticipantAccount?> GetAccount(Guid id, CancellationToken cancellationToken) => Task.FromResult(Accounts.SingleOrDefault(a => a.Id == id));
		public Task<IReadOnlyCollection<NumberRaffle>> List(Guid companyId, int page, int pageSize, CancellationToken cancellationToken) => Task.FromResult<IReadOnlyCollection<NumberRaffle>>(Raffle?.CompanyId == companyId ? [Raffle] : []);
		public Task<IReadOnlyCollection<NumberRaffle>> ListForParticipant(Guid id, int page, int pageSize, CancellationToken cancellationToken) => Task.FromResult<IReadOnlyCollection<NumberRaffle>>(Raffle?.Tickets.Any(t => t.AccountId == id) == true ? [Raffle] : []);
		public Task<IReadOnlyCollection<RaffleAuditEntry>> GetAudit(string code, int page, int pageSize, CancellationToken cancellationToken) => Task.FromResult<IReadOnlyCollection<RaffleAuditEntry>>(Raffle?.Audit.ToArray() ?? []);
		public Task<T?> Update<T>(string code, Guid? companyId, Func<NumberRaffle, T> change, CancellationToken cancellationToken) where T : class
		{
			if (Raffle is null || Raffle.PublicCode != code || (companyId.HasValue && Raffle.CompanyId != companyId)) return Task.FromResult<T?>(null);
			Saved = false;
			var result = change(Raffle);
			Saved = true;
			return Task.FromResult<T?>(result);
		}
	}
}
