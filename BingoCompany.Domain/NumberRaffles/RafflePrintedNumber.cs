namespace BingoCompany.Domain.NumberRaffles;

public sealed class RafflePrintedNumber
{
	private RafflePrintedNumber() { }
	internal RafflePrintedNumber(Guid raffleId, Guid requestId, int number, DateTimeOffset now, RaffleTicket? ticket = null)
	{
		Id = Guid.CreateVersion7();
		RaffleId = raffleId;
		GenerationRequestId = requestId;
		Number = number;
		GeneratedAt = now;
		Code = Id.ToString("N").ToUpperInvariant();
		if (ticket is not null) Activate(ticket.Id, now);
	}
	public Guid Id { get; private set; }
	public Guid RaffleId { get; private set; }
	public Guid GenerationRequestId { get; private set; }
	public int Number { get; private set; }
	public string Code { get; private set; } = null!;
	public DateTimeOffset GeneratedAt { get; private set; }
	public Guid? TicketId { get; private set; }
	public DateTimeOffset? RegisteredAt { get; private set; }
	public string QrCodeValue => $"RAFFLE:{RaffleId:N}:{Code}:{Number}";
	internal void Activate(Guid ticketId, DateTimeOffset now)
	{
		if (TicketId.HasValue) throw new InvalidOperationException("Este número impresso já foi registrado.");
		TicketId = ticketId;
		RegisteredAt = now;
	}
}
