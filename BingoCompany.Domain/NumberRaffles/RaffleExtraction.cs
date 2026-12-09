namespace BingoCompany.Domain.NumberRaffles;

public sealed class RaffleExtraction
{
	private RaffleExtraction() { }
	internal RaffleExtraction(Guid raffleId, Guid requestId, int position, int number, string prize, DateTimeOffset now, string? prizeImageDataUrl = null)
	{
		Id = Guid.CreateVersion7();
		RaffleId = raffleId;
		RequestId = requestId;
		Position = position;
		Number = number;
		Prize = prize;
		PrizeImageDataUrl = prizeImageDataUrl;
		DrawnAt = now;
	}
	public Guid Id { get; private set; }
	public Guid RaffleId { get; private set; }
	public Guid RequestId { get; private set; }
	public int Position { get; private set; }
	public int Number { get; private set; }
	public string? PrizeImageDataUrl { get; private set; }
	public string Prize { get; private set; } = null!;
	public DateTimeOffset DrawnAt { get; private set; }
	public DateTimeOffset? RevealedAt { get; private set; }
	internal void Reveal(DateTimeOffset now) => RevealedAt ??= now;
}
