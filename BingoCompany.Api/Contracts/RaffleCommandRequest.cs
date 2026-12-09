namespace BingoCompany.Api.Contracts;

public sealed record RaffleCommandRequest(Guid RequestId = default, int ExpectedPosition = 0, Guid ExtractionId = default, string? Reason = null);
