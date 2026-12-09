namespace BingoCompany.Domain.NumberRaffles;

public sealed record RafflePrizeDefinition(int Position, string Name, string? ImageDataUrl = null);
