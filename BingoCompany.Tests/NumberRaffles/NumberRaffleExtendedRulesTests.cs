using BingoCompany.Application.NumberRaffles;
using BingoCompany.Domain.NumberRaffles;

namespace BingoCompany.Tests.NumberRaffles;

public sealed class NumberRaffleExtendedRulesTests
{
	private static readonly DateTimeOffset Now = DateTimeOffset.UnixEpoch;
	private readonly Guid _actor = Guid.NewGuid();
	private NumberRaffle Create(bool repeat = false, int quantity = 2) => new(Guid.NewGuid(), _actor, "Festa", 1, 10, ["Primeiro", "Segundo"], "TEST", Now, quantity, repeat);
	[Fact]
	public void Multiple_numbers_share_identity_and_non_repeat_skips_other_numbers_of_previous_winner()
	{
		var raffle = Create();
		var alice = raffle.AssignBatch(_actor, Guid.NewGuid(), Guid.NewGuid(), "Ana", [1, 2], Now);
		raffle.AssignBatch(_actor, Guid.NewGuid(), Guid.NewGuid(), "Bruna", [3], Now);
		Assert.Single(alice.Select(ticket => ticket.ParticipantId).Distinct());
		raffle.Close(_actor, [1, 2, 3], "snapshot", "hash", "proof", "hash", "secret", Now);
		raffle.Start(_actor, Now);
		var first = raffle.Draw(_actor, Guid.NewGuid(), 1, Now);
		raffle.Reveal(_actor, first.Id, Now);
		Assert.Equal(1, first.Number);
		Assert.Equal(3, raffle.Draw(_actor, Guid.NewGuid(), 2, Now).Number);
	}
	[Fact]
	public void Repeat_rule_allows_same_participant_to_win_again_with_another_number()
	{
		var raffle = Create(repeat: true);
		raffle.AssignBatch(_actor, Guid.NewGuid(), Guid.NewGuid(), "Ana", [1, 2], Now);
		raffle.Close(_actor, [1, 2], "snapshot", "hash", "proof", "hash", "secret", Now);
		raffle.Start(_actor, Now);
		var first = raffle.Draw(_actor, Guid.NewGuid(), 1, Now);
		raffle.Reveal(_actor, first.Id, Now);
		Assert.Equal(2, raffle.Draw(_actor, Guid.NewGuid(), 2, Now).Number);
	}
	[Fact]
	public void Closing_requires_enough_distinct_participants_when_repetition_is_disabled()
	{
		var raffle = Create();
		raffle.AssignBatch(_actor, Guid.NewGuid(), Guid.NewGuid(), "Ana", [1, 2], Now);
		Assert.Throws<InvalidOperationException>(() => new RaffleCommitment().Close(raffle, _actor, Now));
	}
	[Fact]
	public void Printed_batches_are_atomic_idempotent_and_can_complete_existing_participation()
	{
		var raffle = Create(quantity: 3);
		var request = Guid.NewGuid();
		var first = raffle.AssignBatch(_actor, request, null, "Ana", [1, 2], Now);
		Assert.All(first, ticket => Assert.Null(ticket.AccountId));
		Assert.Equal(first.Select(ticket => ticket.Id), raffle.AssignBatch(_actor, request, null, "Ana", [1, 2], Now).Select(ticket => ticket.Id));
		Assert.Throws<InvalidOperationException>(() => raffle.AssignBatch(_actor, request, null, "Outra pessoa", [1, 2], Now));
		raffle.AssignBatch(_actor, Guid.NewGuid(), null, "Ana", [3], Now, first.First().ParticipantId);
		Assert.Equal(3, raffle.Tickets.Count);
		Assert.Throws<InvalidOperationException>(() => raffle.AssignBatch(_actor, Guid.NewGuid(), null, "Ana", [4], Now, first.First().ParticipantId));
		Assert.Throws<InvalidOperationException>(() => raffle.AssignBatch(_actor, Guid.NewGuid(), null, "Bia", [2, 5], Now));
		Assert.Equal(3, raffle.Tickets.Count);
	}
	[Fact]
	public void Prize_configuration_preserves_explicit_order_photos_and_locks_after_closing()
	{
		var raffle = Create();
		var photo = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAusB9Y9ZlN8AAAAASUVORK5CYII=";
		raffle.Configure(_actor, "Festa", 2, false, [new(2, "Primeiro"), new(1, "Segundo", photo)], 0, Now);
		Assert.Equal(new[] { "Segundo", "Primeiro" }, raffle.Prizes);
		Assert.Equal(photo, raffle.PrizeDetails.Single(prize => prize.Position == 1).ImageDataUrl);
		Assert.Throws<InvalidOperationException>(() => raffle.Configure(_actor, "Outra", 2, false, [new(1, "A")], 0, Now));
		raffle.AssignBatch(_actor, Guid.NewGuid(), Guid.NewGuid(), "Ana", [1], Now);
		raffle.AssignBatch(_actor, Guid.NewGuid(), Guid.NewGuid(), "Bia", [2], Now);
		Assert.Equal(1, raffle.ConfigurationRevision);
		new RaffleCommitment().Close(raffle, _actor, Now);
		Assert.Throws<InvalidOperationException>(() => raffle.Configure(_actor, "Outra", 2, false, [new(1, "A")], 1, Now));
		raffle.Start(_actor, Now);
		var extraction = raffle.Draw(_actor, Guid.NewGuid(), 1, Now);
		Assert.Equal("Segundo", extraction.Prize);
		Assert.Equal(photo, extraction.PrizeImageDataUrl);
	}
	[Fact]
	public void Configuration_rejects_lot_above_capacity_and_reduction_below_already_issued_numbers()
	{
		Assert.Throws<ArgumentException>(() => Create(quantity: 11));
		var raffle = Create(quantity: 3);
		raffle.AssignBatch(_actor, Guid.NewGuid(), null, "Ana", [1, 2, 3], Now);
		Assert.Throws<InvalidOperationException>(() => raffle.Configure(_actor, "Festa", 2, false, [new(1, "A")], 0, Now));
		Assert.Equal(3, raffle.NumbersPerParticipant);
		Assert.Equal(0, raffle.ConfigurationRevision);
	}
	[Theory]
	[InlineData("data:image/svg+xml;base64,PHN2Zz48L3N2Zz4=")]
	[InlineData("data:image/png;base64,aW52YWxpZA==")]
	[InlineData("https://example.invalid/photo.png")]
	public void Rejects_invalid_or_active_photo_content(string value) => Assert.Throws<ArgumentException>(() => new RafflePrizePhoto(value));
	[Fact]
	public void Version_two_proof_contains_rules_and_anonymous_ownership_without_account_identity()
	{
		var raffle = Create(repeat: true);
		var account = Guid.NewGuid();
		raffle.AssignBatch(_actor, Guid.NewGuid(), account, "Ana privada", [1, 2], Now);
		new RaffleCommitment().Close(raffle, _actor, Now);
		Assert.Contains("\"version\":2", raffle.SnapshotPayload!);
		Assert.DoesNotContain(account.ToString(), raffle.SnapshotPayload!);
		Assert.DoesNotContain("Ana privada", raffle.SnapshotPayload!);
		Assert.Contains("\"allowRepeatWinners\":true", raffle.SnapshotPayload!);
	}
}
