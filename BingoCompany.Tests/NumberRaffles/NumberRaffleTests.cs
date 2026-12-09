using BingoCompany.Application.NumberRaffles;
using BingoCompany.Domain.NumberRaffles;

namespace BingoCompany.Tests.NumberRaffles;

public sealed class NumberRaffleTests
{
	private static readonly DateTimeOffset Now = new(2026, 12, 8, 12, 0, 0, TimeSpan.Zero);
	private readonly Guid _actor = Guid.Parse("00000000-0000-0000-0000-000000000001");
	private NumberRaffle Create(int minimum = 10, int maximum = 12, params string[] prizes) => new(Guid.NewGuid(), _actor, "Confraternização", minimum, maximum, prizes.Length == 0 ? ["Prêmio"] : prizes, "PUBLIC", Now);
	[Theory]
	[InlineData(0, 10)]
	[InlineData(10, 9)]
	[InlineData(1, 10001)]
	[InlineData(1, int.MaxValue)]
	public void Rejects_invalid_ranges(int minimum, int maximum) => Assert.Throws<ArgumentException>(() => Create(minimum, maximum));
	[Fact]
	public void Assigns_unique_numbers_and_returns_existing_ticket_even_after_closing()
	{
		var raffle = Create();
		var account = Guid.NewGuid();
		var first = raffle.Assign(account, "Ana", 10, Now);
		Assert.Same(first, raffle.Assign(account, "Ana", 11, Now));
		Assert.Throws<InvalidOperationException>(() => raffle.Assign(Guid.NewGuid(), "Bia", 10, Now));
		new RaffleCommitment().Close(raffle, _actor, Now);
		Assert.Same(first, raffle.Assign(account, "Ana", 12, Now));
		Assert.Throws<InvalidOperationException>(() => raffle.Assign(Guid.NewGuid(), "Bia", 11, Now));
	}
	[Fact]
	public void Requires_enough_participants_and_exact_eligibility_before_closing()
	{
		var raffle = Create(10, 12, "A", "B");
		raffle.Assign(Guid.NewGuid(), "Ana", 10, Now);
		Assert.Throws<InvalidOperationException>(() => new RaffleCommitment().Close(raffle, _actor, Now));
		raffle.Assign(Guid.NewGuid(), "Bia", 12, Now);
		Assert.Throws<InvalidOperationException>(() => raffle.Close(_actor, [10, 11], "s", "h", "p", "h", "secret", Now));
		new RaffleCommitment().Close(raffle, _actor, Now);
		Assert.Equal(new[] { 10, 12 }, raffle.DrawSequence.Order());
		Assert.Throws<InvalidOperationException>(() => new RaffleCommitment().Close(raffle, _actor, Now));
	}
	[Fact]
	public void Draw_requires_reveal_is_idempotent_and_never_repeats_winners()
	{
		var raffle = Create(10, 12, "A", "B");
		raffle.Assign(Guid.NewGuid(), "Ana", 10, Now);
		raffle.Assign(Guid.NewGuid(), "Bia", 12, Now);
		new RaffleCommitment().Close(raffle, _actor, Now);
		raffle.Start(_actor, Now);
		var request = Guid.NewGuid();
		var first = raffle.Draw(_actor, request, 1, Now);
		Assert.Same(first, raffle.Draw(_actor, request, 1, Now));
		Assert.Throws<InvalidOperationException>(() => raffle.Draw(_actor, Guid.NewGuid(), 2, Now));
		raffle.Reveal(_actor, first.Id, Now);
		var count = raffle.Audit.Count;
		raffle.Reveal(_actor, first.Id, Now);
		Assert.Equal(count, raffle.Audit.Count);
		Assert.Throws<InvalidOperationException>(() => raffle.Draw(_actor, Guid.NewGuid(), 1, Now));
		var second = raffle.Draw(_actor, Guid.NewGuid(), 2, Now);
		Assert.NotEqual(first.Number, second.Number);
		raffle.Reveal(_actor, second.Id, Now);
		Assert.Equal(NumberRaffleStatus.Finished, raffle.Status);
		Assert.Throws<InvalidOperationException>(() => raffle.Draw(_actor, Guid.NewGuid(), 3, Now));
		Assert.Same(first, raffle.Draw(_actor, request, 1, Now));
	}
	[Fact]
	public void Commits_exact_snapshot_and_secret_salted_sequence()
	{
		var raffle = Create();
		raffle.Assign(Guid.NewGuid(), "Nome privado", 11, Now);
		var commitment = new RaffleCommitment();
		commitment.Close(raffle, _actor, Now);
		Assert.Equal(commitment.Hash(raffle.SnapshotPayload!), raffle.SnapshotHash);
		Assert.Equal(commitment.Hash(raffle.CommitmentPayload!), raffle.SequenceHash);
		Assert.DoesNotContain("Nome privado", raffle.SnapshotPayload!);
		Assert.Equal(64, raffle.VerificationSecret!.Length);
		Assert.Contains(raffle.VerificationSecret, raffle.CommitmentPayload!);
	}
	[Fact]
	public void Exhaustion_and_cancellation_are_explicit()
	{
		var raffle = Create(1, 1);
		raffle.Assign(Guid.NewGuid(), "Ana", 1, Now);
		Assert.Throws<InvalidOperationException>(() => new RaffleCommitment().ChooseAvailable(raffle));
		Assert.Throws<ArgumentException>(() => raffle.Cancel(_actor, " ", Now));
		raffle.Cancel(_actor, "Evento adiado", Now);
		Assert.Throws<InvalidOperationException>(() => raffle.Start(_actor, Now));
		Assert.Equal("Evento adiado", raffle.Audit.Last().Details);
	}
	[Fact]
	public void Audit_sequence_preserves_causality_when_all_actions_have_the_same_timestamp()
	{
		var raffle = Create();
		raffle.Assign(Guid.NewGuid(), "Ana", 10, Now);
		new RaffleCommitment().Close(raffle, _actor, Now);
		raffle.Start(_actor, Now);
		var extraction = raffle.Draw(_actor, Guid.NewGuid(), 1, Now);
		raffle.Reveal(_actor, extraction.Id, Now);
		var entries = raffle.Audit.OrderBy(entry => entry.Sequence).ToArray();
		Assert.All(entries, entry => Assert.Equal(Now, entry.OccurredAt));
		Assert.Equal(Enumerable.Range(1, entries.Length), entries.Select(entry => entry.Sequence));
		Assert.Equal("WinnerRevealed", entries[^2].Action);
		Assert.Equal("Finished", entries[^1].Action);
		Assert.Equal(entries.Length, raffle.LastAuditSequence);
	}

}
