namespace BingoCompany.Application.NumberRaffles;

public sealed record RegisterPrintedRaffleNumber(string Reference, string ParticipantName, Guid? ParticipantId = null);
