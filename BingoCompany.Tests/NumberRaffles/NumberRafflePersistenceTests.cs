using BingoCompany.Application.NumberRaffles;
using BingoCompany.Infrastructure.Persistence.Repositories;
using BingoCompany.Domain.Entities;
using BingoCompany.Domain.NumberRaffles;
using BingoCompany.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;

namespace BingoCompany.Tests.NumberRaffles;

public sealed class NumberRafflePersistenceTests
{
	[Fact]
	public async Task Persists_new_tickets_and_audit_on_an_existing_aggregate()
	{
		var options = new DbContextOptionsBuilder<BingoDbContext>().UseInMemoryDatabase(Guid.NewGuid().ToString()).Options;
		var company = new Company("Empresa");
		var account = new ParticipantAccount("Ana", "test@example.invalid", "hash");
		var raffle = new NumberRaffle(company.Id, Guid.NewGuid(), "Festa", 1, 10, ["A"], "PUBLIC", DateTimeOffset.UnixEpoch);
		await using (var db = new BingoDbContext(options))
		{
			db.Companies.Add(company);
			db.ParticipantAccounts.Add(account);
			db.Set<NumberRaffle>().Add(raffle);
			await db.SaveChangesAsync();
		}
		await using (var db = new BingoDbContext(options))
		{
			var saved = await db.Set<NumberRaffle>().Include(r => r.Tickets).SingleAsync();
			saved.Assign(account.Id, account.Name, 5, DateTimeOffset.UnixEpoch);
			await db.SaveChangesAsync();
		}
		await using var read = new BingoDbContext(options);
		var result = await read.Set<NumberRaffle>().Include(r => r.Tickets).Include(r => r.Audit).SingleAsync();
		Assert.Equal(5, Assert.Single(result.Tickets).Number);
		Assert.Equal(2, result.Audit.Count);
		var ticketType = read.Model.FindEntityType(typeof(RaffleTicket))!;
		Assert.Contains(ticketType.GetIndexes(), i => i.IsUnique && i.Properties.Select(p => p.Name).SequenceEqual(new[] { "RaffleId", "Number" }));
		Assert.Contains(ticketType.GetIndexes(), i => !i.IsUnique && i.Properties.Select(p => p.Name).SequenceEqual(new[] { "RaffleId", "AccountId" }));
	}
	[Fact]
	public async Task Public_projection_releases_only_revealed_names_and_completed_proof()
	{
		var options = new DbContextOptionsBuilder<BingoDbContext>().UseInMemoryDatabase(Guid.NewGuid().ToString()).Options;
		await using var db = new BingoDbContext(options);
		var company = new Company("Empresa"); var account = new ParticipantAccount("Ana", "private@example.invalid", "hash");
		var actor = Guid.NewGuid(); var now = DateTimeOffset.UnixEpoch;
		var raffle = new NumberRaffle(company.Id, actor, "Festa", 1, 10, ["TV"], "PUBLIC", now);
		raffle.Assign(account.Id, account.Name, 5, now);
		new RaffleCommitment().Close(raffle, actor, now); raffle.Start(actor, now);
		var extraction = raffle.Draw(actor, Guid.NewGuid(), 1, now);
		db.Companies.Add(company); db.ParticipantAccounts.Add(account); db.Set<NumberRaffle>().Add(raffle); await db.SaveChangesAsync();
		var repository = new NumberRaffleRepository(db);
		var pending = await repository.ReadPublic("PUBLIC", default);
		Assert.Equal(1, pending!.AssignedCount); Assert.Null(pending.VerificationPayload); Assert.Null(Assert.Single(pending.Extractions).WinnerName);
		Assert.Null(await repository.ReadTicket("PUBLIC", Guid.NewGuid(), default));
		Assert.Equal(5, (await repository.ReadTicket("PUBLIC", account.Id, default))!.Number);
		raffle.Reveal(actor, extraction.Id, now); await db.SaveChangesAsync();
		var revealed = await repository.ReadPublic("PUBLIC", default);
		Assert.Equal("Ana", Assert.Single(revealed!.Extractions).WinnerName); Assert.NotNull(revealed.VerificationPayload);
	}

}
