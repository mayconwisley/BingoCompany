namespace BingoCompany.Domain.NumberRaffles;

public sealed record RafflePublicExtraction(Guid Id, int Position, int Number, string Prize, DateTimeOffset DrawnAt, DateTimeOffset? RevealedAt, string? WinnerName, string? PrizeImageDataUrl = null);
