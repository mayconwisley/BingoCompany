using BingoCompany.Domain.NumberRaffles;

namespace BingoCompany.Application.NumberRaffles;

public sealed record RaffleDrawView(Guid Id, int Position, int Number, string Prize, DateTimeOffset DrawnAt, DateTimeOffset? RevealedAt, string? WinnerName, string? PrizeImageDataUrl = null);
