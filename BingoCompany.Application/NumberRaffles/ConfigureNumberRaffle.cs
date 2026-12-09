using BingoCompany.Domain.NumberRaffles;

namespace BingoCompany.Application.NumberRaffles;

public sealed record ConfigureNumberRaffle(string Name, int NumbersPerParticipant, bool AllowRepeatWinners, RafflePrizeDefinition[] Prizes, int ExpectedRevision);
