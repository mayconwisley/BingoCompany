using BingoCompany.Domain.NumberRaffles;

namespace BingoCompany.Application.NumberRaffles;

public sealed record CreateNumberRaffle(string Name, int Minimum, int Maximum, string[] Prizes, int NumbersPerParticipant = 1, bool AllowRepeatWinners = false, RafflePrizeDefinition[]? PrizeDetails = null);
