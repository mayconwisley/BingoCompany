using System.Security.Cryptography;
using System.Text;
using System.Text.Json;
using BingoCompany.Domain.NumberRaffles;

namespace BingoCompany.Application.NumberRaffles;

public sealed class RaffleCommitment
{
	public int ChooseAvailable(NumberRaffle raffle) => ChooseAvailable(raffle, 1)[0];
	public int[] ChooseAvailable(NumberRaffle raffle, int quantity)
	{
		var assigned = raffle.Tickets.Select(ticket => ticket.Number).Concat(raffle.PrintedNumbers.Select(item => item.Number)).ToHashSet();
		var available = Enumerable.Range(raffle.Minimum, checked(raffle.Maximum - raffle.Minimum + 1)).Where(number => !assigned.Contains(number)).ToArray();
		if (quantity < 1 || quantity > available.Length) throw new InvalidOperationException("Não há números disponíveis suficientes para este lote.");
		for (var index = 0; index < quantity; index++)
		{
			var other = RandomNumberGenerator.GetInt32(index, available.Length);
			(available[index], available[other]) = (available[other], available[index]);
		}
		return available[..quantity];
	}
	public void Close(NumberRaffle raffle, Guid actorId, DateTimeOffset now)
	{
		var sequence = raffle.Tickets.Select(t => t.Number).Order().ToArray();
		for (var index = sequence.Length - 1; index > 0; index--)
		{
			var other = RandomNumberGenerator.GetInt32(index + 1);
			(sequence[index], sequence[other]) = (sequence[other], sequence[index]);
		}
		var secret = Convert.ToHexString(RandomNumberGenerator.GetBytes(32));
		var snapshot = JsonSerializer.Serialize(new
		{
			version = 2,
			raffleId = raffle.Id,
			minimum = raffle.Minimum,
			maximum = raffle.Maximum,
			prizes = raffle.Prizes,
			numbersPerParticipant = raffle.NumbersPerParticipant,
			allowRepeatWinners = raffle.AllowRepeatWinners,
			prizeDetails = raffle.PrizeDetails.OrderBy(prize => prize.Position).Select(prize => new { position = prize.Position, name = prize.Name, imageHash = prize.ImageDataUrl is null ? null : Hash(prize.ImageDataUrl) }).ToArray(),
			eligibleNumbers = sequence.Order().ToArray(),
			participants = raffle.Tickets.OrderBy(ticket => ticket.Number).Select(ticket => new { number = ticket.Number, participantId = ticket.ParticipantId }).ToArray()
		});
		var snapshotHash = Hash(snapshot);
		var payload = JsonSerializer.Serialize(new { version = 2, snapshotHash, sequence, secret });
		raffle.Close(actorId, sequence, snapshot, snapshotHash, payload, Hash(payload), secret, now);
	}
	public string Hash(string payload) => Convert.ToHexString(SHA256.HashData(Encoding.UTF8.GetBytes(payload)));
}
