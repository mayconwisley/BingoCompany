using BingoCompany.Domain.NumberRaffles;

namespace BingoCompany.Application.NumberRaffles;

public sealed record RaffleSummary(Guid Id, string Name, string PublicCode, int Minimum, int Maximum, NumberRaffleStatus Status, DateTimeOffset CreatedAt);
