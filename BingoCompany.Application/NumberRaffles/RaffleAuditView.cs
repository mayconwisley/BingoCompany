using BingoCompany.Domain.NumberRaffles;

namespace BingoCompany.Application.NumberRaffles;

public sealed record RaffleAuditView(Guid Id, string Action, string Details, DateTimeOffset OccurredAt);
