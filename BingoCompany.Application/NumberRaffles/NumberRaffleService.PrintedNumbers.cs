using BingoCompany.Domain.NumberRaffles;
namespace BingoCompany.Application.NumberRaffles;

public sealed partial class NumberRaffleService
{
	public async Task<IReadOnlyCollection<RafflePrintedNumberView>?> GeneratePrinted(string code, Guid companyId, Guid actorId, GeneratePrintedRaffleNumbers request, CancellationToken cancellationToken)
	{
		if (request.Quantity is < 1 or > 1000) throw new ArgumentException("Gere de 1 a 1000 números por lote.");
		var result = await repository.Update(code, companyId, raffle =>
		{
			var previous = raffle.PrintedNumbers.Where(item => item.GenerationRequestId == request.RequestId).ToArray();
			var numbers = previous.Length > 0 ? previous.Select(item => item.Number).ToArray() : commitment.ChooseAvailable(raffle, request.Quantity);
			if (previous.Length > 0 && previous.Length != request.Quantity) throw new InvalidOperationException("A geração já foi realizada com outra quantidade.");
			var batch = raffle.GeneratePrinted(actorId, request.RequestId, numbers, clock.GetUtcNow());
			return new PrintedBatch(raffle.Id, batch.Select(item => PrintedView(raffle, item)).ToArray());
		}, cancellationToken);
		if (result is not null) await notifier.Changed(result.RaffleId, cancellationToken);
		return result?.Items;
	}
	public async Task<RaffleIssuedTicket?> RegisterPrinted(string code, Guid companyId, Guid actorId, RegisterPrintedRaffleNumber request, CancellationToken cancellationToken)
	{
		var result = await repository.Update(code, companyId, raffle =>
		{
			var ticket = raffle.RegisterPrinted(actorId, request.Reference, request.ParticipantName, request.ParticipantId, clock.GetUtcNow());
			return new PrintedRegistration(raffle.Id, new(ticket.Id, ticket.ParticipantId, ticket.ParticipantName, ticket.Number, true, ticket.AssignedAt));
		}, cancellationToken);
		if (result is not null) await notifier.Changed(result.RaffleId, cancellationToken);
		return result?.Ticket;
	}
	public Task<IReadOnlyCollection<RafflePrintedNumberView>> PrintedNumbers(string code, Guid companyId, Guid? batchId, Guid? participantId, int page, CancellationToken cancellationToken) => repository.ReadPrintedNumbers(code, companyId, batchId, participantId, NormalizePage(page), cancellationToken);
	private static RafflePrintedNumberView PrintedView(NumberRaffle raffle, RafflePrintedNumber printed)
	{
		var ticket = raffle.Tickets.SingleOrDefault(item => item.Id == printed.TicketId);
		return new(printed.Id, printed.Code, printed.Number, printed.QrCodeValue, printed.GeneratedAt, printed.RegisteredAt, ticket?.ParticipantId, ticket?.ParticipantName);
	}
	private sealed record PrintedBatch(Guid RaffleId, IReadOnlyCollection<RafflePrintedNumberView> Items);
	private sealed record PrintedRegistration(Guid RaffleId, RaffleIssuedTicket Ticket);
}
