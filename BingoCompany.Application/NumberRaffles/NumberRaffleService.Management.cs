using BingoCompany.Domain.NumberRaffles;

namespace BingoCompany.Application.NumberRaffles;

public sealed partial class NumberRaffleService
{
	public async Task<RaffleView?> Configure(string code, Guid companyId, Guid actorId, ConfigureNumberRaffle request, CancellationToken cancellationToken)
	{
		var result = await repository.Update(code, companyId, raffle =>
		{
			raffle.Configure(actorId, request.Name, request.NumbersPerParticipant, request.AllowRepeatWinners, request.Prizes ?? [], request.ExpectedRevision, clock.GetUtcNow());
			return View(raffle);
		}, cancellationToken);
		if (result is not null) await notifier.Changed(result.Id, cancellationToken);
		return result;
	}
	public async Task<IReadOnlyCollection<RaffleIssuedTicket>?> IssuePrinted(string code, Guid companyId, Guid actorId, IssuePrintedRaffleNumbers request, CancellationToken cancellationToken)
	{
		var result = await repository.Update(code, companyId, raffle =>
		{
			var existing = raffle.Tickets.Where(ticket => ticket.IssueRequestId == request.RequestId).ToArray();
			if (existing.Length > 0 && existing.Length != request.Quantity) throw new InvalidOperationException("O identificador da emissão já foi usado com outra quantidade.");
			var numbers = existing.Length > 0 ? existing.Select(ticket => ticket.Number).ToArray() : commitment.ChooseAvailable(raffle, request.Quantity);
			var batch = raffle.AssignBatch(actorId, request.RequestId, null, request.ParticipantName, numbers, clock.GetUtcNow(), request.ParticipantId);
			return new IssuedBatch(raffle.Id, batch.OrderBy(ticket => ticket.Number).Select(ticket => new RaffleIssuedTicket(ticket.Id, ticket.ParticipantId, ticket.ParticipantName, ticket.Number, !ticket.AccountId.HasValue, ticket.AssignedAt)).ToArray());
		}, cancellationToken);
		if (result is not null) await notifier.Changed(result.RaffleId, cancellationToken);
		return result?.Tickets;
	}
	public Task<IReadOnlyCollection<RaffleIssuedTicket>> IssuedTickets(string code, Guid companyId, Guid? participantId, int page, CancellationToken cancellationToken) => repository.ReadIssuedTickets(code, companyId, participantId, NormalizePage(page), cancellationToken);
	private sealed record IssuedBatch(Guid RaffleId, IReadOnlyCollection<RaffleIssuedTicket> Tickets);
}
