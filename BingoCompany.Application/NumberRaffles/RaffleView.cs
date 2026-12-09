using BingoCompany.Domain.NumberRaffles;

namespace BingoCompany.Application.NumberRaffles;

public sealed record RaffleView(Guid Id, string Name, string PublicCode, int Minimum, int Maximum, NumberRaffleStatus Status, string[] Prizes, int AssignedCount, DateTimeOffset? ClosedAt, string? SnapshotPayload, string? SnapshotHash, string? SequenceHash, IReadOnlyCollection<RaffleDrawView> Extractions, string? VerificationPayload, int NumbersPerParticipant = 1, bool AllowRepeatWinners = false, int ParticipantCount = 0, int Revision = 0, IReadOnlyCollection<RafflePrizeDefinition>? PrizeDetails = null);
