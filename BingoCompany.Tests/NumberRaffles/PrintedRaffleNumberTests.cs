using BingoCompany.Application.NumberRaffles;
using BingoCompany.Domain.NumberRaffles;
namespace BingoCompany.Tests.NumberRaffles;

public sealed class PrintedRaffleNumberTests
{
	private readonly Guid _actor = Guid.NewGuid();
	private static readonly DateTimeOffset Now = DateTimeOffset.UnixEpoch;
	private NumberRaffle Create(int quantity = 2) => new(Guid.NewGuid(), _actor, "Festa", 1, 10, ["TV"], "CODE", Now, quantity);
	[Fact]
	public void Generated_numbers_are_reserved_but_not_eligible_until_registered()
	{
		var raffle = Create();
		var printed = raffle.GeneratePrinted(_actor, Guid.NewGuid(), [1, 2], Now).ToArray();
		Assert.Empty(raffle.Tickets);
		Assert.DoesNotContain(1, new RaffleCommitment().ChooseAvailable(raffle, 8));
		Assert.Throws<InvalidOperationException>(() => new RaffleCommitment().Close(raffle, _actor, Now));
		Assert.Throws<InvalidOperationException>(() => raffle.AssignBatch(_actor, Guid.NewGuid(), Guid.NewGuid(), "Digital", [1], Now));
		var ticket = raffle.RegisterPrinted(_actor, printed[0].QrCodeValue, "Ana", null, Now);
		Assert.Equal(1, ticket.Number);
		Assert.Equal(ticket.Id, printed[0].TicketId);
		new RaffleCommitment().Close(raffle, _actor, Now);
		Assert.Equal(new[] { 1 }, raffle.DrawSequence);
		Assert.Throws<InvalidOperationException>(() => raffle.RegisterPrinted(_actor, printed[1].Code, "Bia", null, Now));
	}
	[Fact]
	public void Registration_is_idempotent_protects_identity_and_enforces_participant_limit()
	{
		var raffle = Create(); var printed = raffle.GeneratePrinted(_actor, Guid.NewGuid(), [1, 2, 3], Now).ToArray();
		var first = raffle.RegisterPrinted(_actor, printed[0].QrCodeValue, "Ana", null, Now);
		Assert.Equal(first.Id, raffle.RegisterPrinted(_actor, printed[0].Code, "Ana", null, Now).Id);
		Assert.Throws<InvalidOperationException>(() => raffle.RegisterPrinted(_actor, printed[0].Code, "Bia", null, Now));
		var second = raffle.RegisterPrinted(_actor, printed[1].QrCodeValue, "Ana", first.ParticipantId, Now);
		Assert.Equal(first.ParticipantId, second.ParticipantId);
		Assert.Throws<InvalidOperationException>(() => raffle.RegisterPrinted(_actor, printed[2].Code, "Ana", first.ParticipantId, Now));
		Assert.Null(printed[2].RegisteredAt);
		Assert.Equal(2, raffle.Tickets.Count);
	}
	[Fact]
	public void Rejects_foreign_or_tampered_qr_and_unknown_code()
	{
		var raffle = Create(); var printed = raffle.GeneratePrinted(_actor, Guid.NewGuid(), [1], Now).Single();
		Assert.Throws<ArgumentException>(() => raffle.RegisterPrinted(_actor, $"RAFFLE:{Guid.NewGuid():N}:{printed.Code}:1", "Ana", null, Now));
		Assert.Throws<ArgumentException>(() => raffle.RegisterPrinted(_actor, $"RAFFLE:{raffle.Id:N}:{printed.Code}:2", "Ana", null, Now));
		Assert.Throws<InvalidOperationException>(() => raffle.RegisterPrinted(_actor, "UNKNOWN", "Ana", null, Now));
		Assert.Empty(raffle.Tickets);
	}
	[Fact]
	public void Generation_retries_return_same_batch_and_overlapping_numbers_are_rejected_atomically()
	{
		var raffle = Create(); var requestId = Guid.NewGuid(); var first = raffle.GeneratePrinted(_actor, requestId, [1, 2], Now);
		Assert.Equal(first.Select(item => item.Id), raffle.GeneratePrinted(_actor, requestId, [1, 2], Now).Select(item => item.Id));
		Assert.Throws<InvalidOperationException>(() => raffle.GeneratePrinted(_actor, requestId, [1], Now));
		Assert.Throws<InvalidOperationException>(() => raffle.GeneratePrinted(_actor, Guid.NewGuid(), [2, 3], Now));
		Assert.Equal(2, raffle.PrintedNumbers.Count);
	}
}
