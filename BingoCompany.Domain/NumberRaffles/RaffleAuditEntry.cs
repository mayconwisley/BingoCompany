namespace BingoCompany.Domain.NumberRaffles;

public sealed class RaffleAuditEntry
{
	private RaffleAuditEntry() { }
	internal RaffleAuditEntry(Guid raffleId, Guid actorId, int sequence, string action, string details, DateTimeOffset now)
	{
		Id = Guid.CreateVersion7();
		RaffleId = raffleId;
		ActorId = actorId;
		Sequence = sequence;
		Action = action;
		Details = details;
		OccurredAt = now;
	}
	public Guid Id { get; private set; }
	public Guid RaffleId { get; private set; }
	public Guid ActorId { get; private set; }
	public int Sequence { get; private set; }
	public string Action { get; private set; } = null!;
	public string Details { get; private set; } = null!;
	public DateTimeOffset OccurredAt { get; private set; }
}
