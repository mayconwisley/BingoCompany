namespace BingoCompany.Application.NumberRaffles;

public sealed record IssuePrintedRaffleNumbers(Guid RequestId, string ParticipantName, int Quantity, Guid? ParticipantId = null);
