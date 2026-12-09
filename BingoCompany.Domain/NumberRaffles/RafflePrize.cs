namespace BingoCompany.Domain.NumberRaffles;

public sealed class RafflePrize
{
	private RafflePrize() { }
	internal RafflePrize(Guid raffleId, RafflePrizeDefinition definition)
	{
		if (definition.Position < 1 || string.IsNullOrWhiteSpace(definition.Name) || definition.Name.Trim().Length > 150)
			throw new ArgumentException("Informe a ordem e um nome de até 150 caracteres para cada prêmio.");
		Id = Guid.CreateVersion7();
		RaffleId = raffleId;
		Position = definition.Position;
		Name = definition.Name.Trim();
		ImageDataUrl = string.IsNullOrWhiteSpace(definition.ImageDataUrl) ? null : new RafflePrizePhoto(definition.ImageDataUrl).DataUrl;
	}
	public Guid Id { get; private set; }
	public Guid RaffleId { get; private set; }
	public int Position { get; private set; }
	public string Name { get; private set; } = null!;
	public string? ImageDataUrl { get; private set; }
}
