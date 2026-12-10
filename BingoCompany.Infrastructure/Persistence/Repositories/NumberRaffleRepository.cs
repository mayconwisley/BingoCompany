using BingoCompany.Domain.Entities;
using BingoCompany.Domain.NumberRaffles;
using BingoCompany.Domain.Repositories;
using Microsoft.EntityFrameworkCore;

namespace BingoCompany.Infrastructure.Persistence.Repositories;

public sealed class NumberRaffleRepository(BingoDbContext db) : INumberRaffleRepository
{
	public async Task Add(NumberRaffle raffle, CancellationToken cancellationToken)
	{
		db.Set<NumberRaffle>().Add(raffle);
		await db.SaveChangesAsync(cancellationToken);
	}
	public Task<RafflePublicState?> ReadPublic(string publicCode, CancellationToken cancellationToken) =>
		db.Set<NumberRaffle>()
			.AsNoTracking()
			.Where(raffle => raffle.PublicCode == publicCode)
			.Select(raffle => new RafflePublicState(
				raffle.Id, raffle.Name, raffle.PublicCode, raffle.Minimum, raffle.Maximum, raffle.Status, raffle.Prizes,
				raffle.Tickets.Count, raffle.ClosedAt, raffle.SnapshotPayload, raffle.SnapshotHash, raffle.SequenceHash,
				raffle.Extractions.OrderBy(extraction => extraction.Position)
					.Select(extraction => new RafflePublicExtraction(
						extraction.Id, extraction.Position, extraction.Number, extraction.Prize, extraction.DrawnAt, extraction.RevealedAt,
						extraction.RevealedAt.HasValue
							? raffle.Tickets.Where(ticket => ticket.Number == extraction.Number).Select(ticket => ticket.ParticipantName).FirstOrDefault()
							: null, extraction.PrizeImageDataUrl))
					.ToArray(),
				raffle.Status == NumberRaffleStatus.Finished || raffle.Status == NumberRaffleStatus.Cancelled ? raffle.CommitmentPayload : null,
				raffle.NumbersPerParticipant, raffle.AllowRepeatWinners, raffle.Tickets.Select(ticket => ticket.ParticipantId).Distinct().Count(), raffle.ConfigurationRevision,
				raffle.PrizeDetails.OrderBy(prize => prize.Position).Select(prize => new RafflePrizeDefinition(prize.Position, prize.Name, prize.ImageDataUrl)).ToArray()))
			.SingleOrDefaultAsync(cancellationToken);

	public async Task<RaffleParticipation?> ReadTicket(string publicCode, Guid accountId, CancellationToken cancellationToken)
	{
		var tickets = await db.Set<RaffleTicket>().AsNoTracking().Where(ticket => ticket.AccountId == accountId).OrderBy(ticket => ticket.Number)
			.Join(db.Set<NumberRaffle>().Where(raffle => raffle.PublicCode == publicCode), ticket => ticket.RaffleId, raffle => raffle.Id,
				(ticket, raffle) => new RaffleParticipation(raffle.PublicCode, raffle.Name, ticket.Number, ticket.AssignedAt, raffle.Status)).ToArrayAsync(cancellationToken);
		return tickets.Length == 0 ? null : tickets[0] with { Numbers = tickets.Select(ticket => ticket.Number).ToArray() };
	}

	public async Task<IReadOnlyCollection<RaffleIssuedTicket>> ReadIssuedTickets(string code, Guid companyId, Guid? participantId, int page, CancellationToken cancellationToken) =>
		await db.Set<RaffleTicket>().AsNoTracking()
			.Where(ticket => (!participantId.HasValue || ticket.ParticipantId == participantId)
				&& db.Set<NumberRaffle>().Any(raffle => raffle.Id == ticket.RaffleId && raffle.PublicCode == code && raffle.CompanyId == companyId))
			.OrderBy(ticket => ticket.AssignedAt).ThenBy(ticket => ticket.Id)
			.Skip((page - 1) * 100).Take(100)
			.Select(ticket => new RaffleIssuedTicket(ticket.Id, ticket.ParticipantId, ticket.ParticipantName, ticket.Number, !ticket.AccountId.HasValue, ticket.AssignedAt, db.Set<RafflePrintedNumber>().Where(printed => printed.TicketId == ticket.Id).Select(printed => printed.Code).FirstOrDefault()))
			.ToArrayAsync(cancellationToken);

	public async Task<IReadOnlyCollection<RafflePrintedNumberView>> ReadPrintedNumbers(string code, Guid companyId, Guid? batchId, Guid? participantId, int page, CancellationToken cancellationToken) =>
	 await db.Set<RafflePrintedNumber>().AsNoTracking()
	  .Where(item => (!batchId.HasValue || item.GenerationRequestId == batchId)
	   && db.Set<NumberRaffle>().Any(raffle => raffle.Id == item.RaffleId && raffle.PublicCode == code && raffle.CompanyId == companyId)
	   && (!participantId.HasValue || db.Set<RaffleTicket>().Any(ticket => ticket.Id == item.TicketId && ticket.ParticipantId == participantId)))
	  .OrderBy(item => item.GeneratedAt).ThenBy(item => item.Id).Skip((page - 1) * 100).Take(100)
	  .Select(item => new RafflePrintedNumberView(item.Id, item.Code, item.Number, "RAFFLE:" + item.RaffleId.ToString("N") + ":" + item.Code + ":" + item.Number, item.GeneratedAt, item.RegisteredAt,
	   db.Set<RaffleTicket>().Where(ticket => ticket.Id == item.TicketId).Select(ticket => (Guid?)ticket.ParticipantId).FirstOrDefault(),
	   db.Set<RaffleTicket>().Where(ticket => ticket.Id == item.TicketId).Select(ticket => ticket.ParticipantName).FirstOrDefault())).ToArrayAsync(cancellationToken);

	public async Task<IReadOnlyCollection<NumberRaffle>> List(Guid companyId, int page, int pageSize, CancellationToken cancellationToken) =>
	 await db.Set<NumberRaffle>().AsNoTracking().Where(r => r.CompanyId == companyId).OrderByDescending(r => r.CreatedAt).ThenBy(r => r.Id).Skip((page - 1) * pageSize).Take(pageSize).ToArrayAsync(cancellationToken);
	public async Task<IReadOnlyCollection<NumberRaffle>> ListForParticipant(Guid accountId, int page, int pageSize, CancellationToken cancellationToken) =>
	 await db.Set<NumberRaffle>().AsNoTracking().Where(r => r.Tickets.Any(t => t.AccountId == accountId)).Include(r => r.Tickets.Where(t => t.AccountId == accountId)).OrderByDescending(r => r.CreatedAt).ThenBy(r => r.Id).Skip((page - 1) * pageSize).Take(pageSize).ToArrayAsync(cancellationToken);
	public async Task<IReadOnlyCollection<RaffleAuditEntry>> GetAudit(string publicCode, int page, int pageSize, CancellationToken cancellationToken) =>
	 await db.Set<RaffleAuditEntry>().AsNoTracking().Where(e => db.Set<NumberRaffle>().Any(r => r.Id == e.RaffleId && r.PublicCode == publicCode)).OrderBy(e => e.Sequence).Skip((page - 1) * pageSize).Take(pageSize).ToArrayAsync(cancellationToken);
	public Task<ParticipantAccount?> GetAccount(Guid accountId, CancellationToken cancellationToken) => db.ParticipantAccounts.AsNoTracking().SingleOrDefaultAsync(a => a.Id == accountId, cancellationToken);
	public async Task<T?> Update<T>(string publicCode, Guid? companyId, Func<NumberRaffle, T> change, CancellationToken cancellationToken) where T : class
	{
		var strategy = db.Database.CreateExecutionStrategy();
		return await strategy.ExecuteAsync(async () =>
		{
			db.ChangeTracker.Clear();
			await using var transaction = await db.Database.BeginTransactionAsync(cancellationToken);
			// Todas as mutações bloqueiam a raiz antes de carregar suas participações e extrações.
			var raffle = await db.Set<NumberRaffle>().FromSqlInterpolated($"SELECT * FROM bingo.\"NumberRaffles\" WHERE \"PublicCode\" = {publicCode} FOR UPDATE").SingleOrDefaultAsync(cancellationToken);
			if (raffle is null || (companyId.HasValue && raffle.CompanyId != companyId.Value)) return null;
			await db.Entry(raffle).Collection(r => r.Tickets).LoadAsync(cancellationToken);
			await db.Entry(raffle).Collection(r => r.PrintedNumbers).LoadAsync(cancellationToken);
			await db.Entry(raffle).Collection(r => r.Extractions).LoadAsync(cancellationToken);
			await db.Entry(raffle).Collection(r => r.PrizeDetails).LoadAsync(cancellationToken);
			var result = change(raffle);
			await db.SaveChangesAsync(cancellationToken);
			await transaction.CommitAsync(cancellationToken);
			return result;
		});
	}
}
