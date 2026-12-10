namespace BingoCompany.Domain.NumberRaffles;

public sealed record RafflePrintedNumberView(Guid Id, string Code, int Number, string QrCodeValue, DateTimeOffset GeneratedAt, DateTimeOffset? RegisteredAt, Guid? ParticipantId, string? ParticipantName);
