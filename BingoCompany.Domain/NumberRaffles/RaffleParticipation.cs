namespace BingoCompany.Domain.NumberRaffles;

public sealed record RaffleParticipation(string PublicCode, string Name, int Number, DateTimeOffset AssignedAt, NumberRaffleStatus Status, int[]? Numbers = null);
