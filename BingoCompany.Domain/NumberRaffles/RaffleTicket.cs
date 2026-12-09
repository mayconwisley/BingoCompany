namespace BingoCompany.Domain.NumberRaffles;

public sealed class RaffleTicket
{
	private RaffleTicket() { }
	internal RaffleTicket(Guid raffleId, Guid? accountId, string name, int number, DateTimeOffset now, Guid participantId, Guid issueRequestId)
	{
		Id = Guid.CreateVersion7();
		RaffleId = raffleId;
		AccountId = accountId;
		ParticipantId = participantId;
		IssueRequestId = issueRequestId;
		ParticipantName = name;
		Number = number;
		AssignedAt = now;
	}
	public Guid Id { get; private set; }
	public Guid RaffleId { get; private set; }
	public Guid ParticipantId { get; private set; }
	public Guid IssueRequestId { get; private set; }
	public Guid? AccountId { get; private set; }
	public string ParticipantName { get; private set; } = null!;
	public int Number { get; private set; }
	public DateTimeOffset AssignedAt { get; private set; }
}
