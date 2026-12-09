using BingoCompany.Domain.NumberRaffles;

namespace BingoCompany.Application.NumberRaffles;

public sealed record MyRaffleNumber(string PublicCode, string RaffleName, int Number, DateTimeOffset AssignedAt, NumberRaffleStatus Status, int[]? Numbers = null);
