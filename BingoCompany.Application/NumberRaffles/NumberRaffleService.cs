using System.Security.Cryptography;
using BingoCompany.Application.Interfaces;
using BingoCompany.Domain.NumberRaffles;
using BingoCompany.Domain.Repositories;

namespace BingoCompany.Application.NumberRaffles;

public sealed partial class NumberRaffleService(INumberRaffleRepository repository, INumberRaffleNotifier notifier, TimeProvider clock, RaffleCommitment commitment) : INumberRaffleService
{
	public async Task<RaffleSummary> Create(Guid companyId, Guid actorId, CreateNumberRaffle request, CancellationToken cancellationToken)
	{
		var raffle = new NumberRaffle(companyId, actorId, request.Name, request.Minimum, request.Maximum, request.Prizes ?? [], Convert.ToHexString(RandomNumberGenerator.GetBytes(16)), clock.GetUtcNow(), request.NumbersPerParticipant, request.AllowRepeatWinners, request.PrizeDetails);
		await repository.Add(raffle, cancellationToken);
		return Summary(raffle);
	}
	public async Task<IReadOnlyCollection<RaffleSummary>> List(Guid companyId, int page, CancellationToken cancellationToken) =>
	 (await repository.List(companyId, NormalizePage(page), 20, cancellationToken)).Select(Summary).ToArray();
	public async Task<IReadOnlyCollection<MyRaffleNumber>> Mine(Guid accountId, int page, CancellationToken cancellationToken) =>
	 (await repository.ListForParticipant(accountId, NormalizePage(page), 20, cancellationToken)).Select(r => Ticket(r, r.Tickets.First(t => t.AccountId == accountId))).ToArray();
	public async Task<RaffleView?> Get(string code, CancellationToken cancellationToken)
	{
		var raffle = await repository.ReadPublic(code, cancellationToken);
		return raffle is null ? null : new RaffleView(raffle.Id, raffle.Name, raffle.PublicCode, raffle.Minimum, raffle.Maximum, raffle.Status, raffle.Prizes, raffle.AssignedCount, raffle.ClosedAt, raffle.SnapshotPayload, raffle.SnapshotHash, raffle.SequenceHash,
		 raffle.Extractions.Select(e => new RaffleDrawView(e.Id, e.Position, e.Number, e.Prize, e.DrawnAt, e.RevealedAt, e.WinnerName, e.PrizeImageDataUrl)).ToArray(), raffle.VerificationPayload, raffle.NumbersPerParticipant, raffle.AllowRepeatWinners, raffle.ParticipantCount, raffle.Revision, raffle.PrizeDetails);
	}
	public async Task<IReadOnlyCollection<RaffleAuditView>> Audit(string code, int page, CancellationToken cancellationToken) =>
	 (await repository.GetAudit(code, NormalizePage(page), 50, cancellationToken)).Select(e => new RaffleAuditView(e.Id, e.Action, e.Details, e.OccurredAt)).ToArray();
	public async Task<MyRaffleNumber?> GetTicket(string code, Guid accountId, CancellationToken cancellationToken)
	{
		var ticket = await repository.ReadTicket(code, accountId, cancellationToken);
		return ticket is null ? null : new MyRaffleNumber(ticket.PublicCode, ticket.Name, ticket.Number, ticket.AssignedAt, ticket.Status, ticket.Numbers ?? [ticket.Number]);
	}
	public async Task<MyRaffleNumber?> Join(string code, Guid accountId, CancellationToken cancellationToken)
	{
		var account = await repository.GetAccount(accountId, cancellationToken) ?? throw new UnauthorizedAccessException("Conta de participante não encontrada.");
		var result = await repository.Update(code, null, raffle =>
		{
			var existing = raffle.Tickets.Where(ticket => ticket.AccountId == accountId).ToArray();
			var remaining = raffle.NumbersPerParticipant - existing.Length;
			if (remaining > 0 && raffle.Status == NumberRaffleStatus.RegistrationOpen)
				raffle.AssignBatch(accountId, Guid.CreateVersion7(), accountId, account.Name, commitment.ChooseAvailable(raffle, remaining), clock.GetUtcNow());
			var ticket = raffle.Tickets.FirstOrDefault(item => item.AccountId == accountId) ?? throw new InvalidOperationException("As inscrições estão fechadas.");
			return new RaffleJoinResult(raffle.Id, Ticket(raffle, ticket));
		}, cancellationToken);
		if (result is not null) await notifier.Changed(result.RaffleId, cancellationToken);
		return result?.Ticket;
	}
	public async Task<RaffleView?> Execute(string code, Guid companyId, Guid actorId, string action, Guid requestId, int expectedPosition, Guid extractionId, string? reason, CancellationToken cancellationToken)
	{
		var result = await repository.Update(code, companyId, raffle =>
		{
			var now = clock.GetUtcNow();
			switch (action)
			{
				case "begin":
					if (raffle.Status == NumberRaffleStatus.Drawing) break;
					if (raffle.Status == NumberRaffleStatus.RegistrationOpen) commitment.Close(raffle, actorId, now);
					raffle.Start(actorId, now);
					break;
				case "close":
					commitment.Close(raffle, actorId, now);
					break;
				case "start":
					raffle.Start(actorId, now);
					break;
				case "draw":
					raffle.Draw(actorId, requestId, expectedPosition, now);
					break;
				case "reveal":
					raffle.Reveal(actorId, extractionId, now);
					break;
				case "cancel":
					raffle.Cancel(actorId, reason ?? "", now);
					break;
				default: throw new ArgumentException("Ação de sorteio inválida.");
			}
			return View(raffle);
		}, cancellationToken);
		if (result is not null) await notifier.Changed(result.Id, cancellationToken);
		return result;
	}
	private static int NormalizePage(int page) => Math.Clamp(page, 1, 100_000);
	private static RaffleSummary Summary(NumberRaffle r) => new(r.Id, r.Name, r.PublicCode, r.Minimum, r.Maximum, r.Status, r.CreatedAt);
	private static MyRaffleNumber Ticket(NumberRaffle raffle, RaffleTicket ticket)
	{
		var tickets = raffle.Tickets.Where(item => item.ParticipantId == ticket.ParticipantId).OrderBy(item => item.Number).ToArray();
		return new MyRaffleNumber(raffle.PublicCode, raffle.Name, tickets[0].Number, tickets[0].AssignedAt, raffle.Status, tickets.Select(item => item.Number).ToArray());
	}
	private static RaffleView View(NumberRaffle r) => new(r.Id, r.Name, r.PublicCode, r.Minimum, r.Maximum, r.Status, r.Prizes.ToArray(), r.Tickets.Count, r.ClosedAt, r.SnapshotPayload, r.SnapshotHash, r.SequenceHash,
	 r.Extractions.OrderBy(e => e.Position).Select(e => new RaffleDrawView(e.Id, e.Position, e.Number, e.Prize, e.DrawnAt, e.RevealedAt, e.RevealedAt.HasValue ? r.Tickets.Single(t => t.Number == e.Number).ParticipantName : null, e.PrizeImageDataUrl)).ToArray(),
	 r.Status is NumberRaffleStatus.Finished or NumberRaffleStatus.Cancelled ? r.CommitmentPayload : null, r.NumbersPerParticipant, r.AllowRepeatWinners, r.Tickets.Select(ticket => ticket.ParticipantId).Distinct().Count(), r.ConfigurationRevision, r.PrizeDetails.OrderBy(prize => prize.Position).Select(prize => new RafflePrizeDefinition(prize.Position, prize.Name, prize.ImageDataUrl)).ToArray());
	private sealed record RaffleJoinResult(Guid RaffleId, MyRaffleNumber Ticket);
}
