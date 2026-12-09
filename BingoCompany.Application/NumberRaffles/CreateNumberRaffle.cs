using BingoCompany.Domain.NumberRaffles;

namespace BingoCompany.Application.NumberRaffles;

public sealed record CreateNumberRaffle(string Name, int Minimum, int Maximum, string[] Prizes);
