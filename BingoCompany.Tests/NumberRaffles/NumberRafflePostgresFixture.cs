using BingoCompany.Infrastructure.Persistence;
using BingoCompany.Domain.Entities;
using Microsoft.EntityFrameworkCore.Infrastructure;
using Microsoft.EntityFrameworkCore.Migrations;
using Microsoft.EntityFrameworkCore;
using Npgsql;

namespace BingoCompany.Tests.NumberRaffles;

public sealed class NumberRafflePostgresFixture : IAsyncLifetime
{
	private string? _connectionString;
	public Guid ExistingBingoId { get; private set; }
	public Guid ExistingRaffleId { get; private set; }
	public BingoDbContext CreateContext()
	{
		if (_connectionString is null) throw new InvalidOperationException("Configure a conexão de testes PostgreSQL.");
		var options = new DbContextOptionsBuilder<BingoDbContext>().UseNpgsql(_connectionString, postgres =>
		{
			postgres.EnableRetryOnFailure(2);
			postgres.UseQuerySplittingBehavior(QuerySplittingBehavior.SplitQuery);
			postgres.MigrationsHistoryTable("__EFMigrationsHistory", "public");
		}).Options;
		return new BingoDbContext(options);
	}
	public async Task InitializeAsync()
	{
		var connection = Environment.GetEnvironmentVariable("BINGO_TEST_POSTGRES");
		if (string.IsNullOrWhiteSpace(connection)) return;
		var builder = new NpgsqlConnectionStringBuilder(connection);
		if (builder.Host is not ("127.0.0.1" or "localhost") || builder.Database is null || !builder.Database.StartsWith("bingo_raffle_tests", StringComparison.Ordinal))
			throw new InvalidOperationException("Os testes exigem PostgreSQL local e banco com prefixo bingo_raffle_tests; não use o banco da aplicação.");
		_connectionString = connection;
		await using var db = CreateContext();
		if ((await db.Database.GetAppliedMigrationsAsync()).Any())
			throw new InvalidOperationException("Use um banco de testes novo e vazio; migrations existentes não serão revertidas.");
		await db.GetService<IMigrator>().MigrateAsync("20260903010746_AddCardPurchaseExperience");
		var company = new Company("Empresa anterior à modalidade");
		var bingo = new BingoEvent(company.Id, "Bingo anterior à migration");
		db.Companies.Add(company); db.Events.Add(bingo); await db.SaveChangesAsync();
		ExistingBingoId = bingo.Id;
		await db.GetService<IMigrator>().MigrateAsync("20261209011843_AddNumberRaffles");
		ExistingRaffleId = Guid.CreateVersion7();
		var account = new ParticipantAccount("Participante anterior", $"{Guid.NewGuid():N}@example.invalid", "hash de teste");
		db.ParticipantAccounts.Add(account);
		await db.SaveChangesAsync();
		var createdAt = DateTimeOffset.UnixEpoch;
		await db.Database.ExecuteSqlInterpolatedAsync($"""
			INSERT INTO bingo."NumberRaffles" ("Id", "CompanyId", "Name", "PublicCode", "Minimum", "Maximum", "Prizes", "Status", "CreatedAt", "DrawSequence")
			VALUES ({ExistingRaffleId}, {company.Id}, {"Sorteio anterior à ordenação"}, {"OLD-AUDIT"}, 1, 10, {new[] { "Prêmio" }}, 0, {createdAt}, {Array.Empty<int>()});
			INSERT INTO bingo."RaffleTickets" ("Id", "RaffleId", "AccountId", "ParticipantName", "Number", "AssignedAt")
			VALUES ({Guid.CreateVersion7()}, {ExistingRaffleId}, {account.Id}, {account.Name}, 1, {createdAt.AddSeconds(1)});
			INSERT INTO bingo."RaffleAuditEntries" ("Id", "RaffleId", "ActorId", "Action", "Details", "OccurredAt")
			VALUES ({Guid.CreateVersion7()}, {ExistingRaffleId}, {account.Id}, {"Created"}, {"Sorteio criado"}, {createdAt}),
			       ({Guid.CreateVersion7()}, {ExistingRaffleId}, {account.Id}, {"NumberAssigned"}, {"Número 1 distribuído"}, {createdAt.AddSeconds(1)});
			""");
		await db.Database.MigrateAsync();
	}
	public Task DisposeAsync() => Task.CompletedTask;
}
