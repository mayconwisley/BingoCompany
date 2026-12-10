namespace BingoCompany.Domain.NumberRaffles;

public sealed record RaffleIssuedTicket(Guid TicketId, Guid ParticipantId, string ParticipantName, int Number, bool IsPrinted, DateTimeOffset AssignedAt, string? PrintedCode = null);
