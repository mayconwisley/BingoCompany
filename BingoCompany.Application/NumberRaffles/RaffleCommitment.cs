using System.Security.Cryptography;
using System.Text;
using System.Text.Json;
using BingoCompany.Domain.NumberRaffles;

namespace BingoCompany.Application.NumberRaffles;

public sealed class RaffleCommitment
{
	public int ChooseAvailable(NumberRaffle raffle)
	{
		var assigned = raffle.Tickets.Select(t => t.Number).ToHashSet();
		var available = Enumerable.Range(raffle.Minimum, checked(raffle.Maximum - raffle.Minimum + 1)).Where(n => !assigned.Contains(n)).ToArray();
		if (available.Length == 0) throw new InvalidOperationException("Todos os números deste sorteio já foram distribuídos.");
		return available[RandomNumberGenerator.GetInt32(available.Length)];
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
		var snapshot = JsonSerializer.Serialize(new { version = 1, raffleId = raffle.Id, minimum = raffle.Minimum, maximum = raffle.Maximum, prizes = raffle.Prizes, eligibleNumbers = sequence.Order().ToArray() });
		var snapshotHash = Hash(snapshot);
		var payload = JsonSerializer.Serialize(new { version = 1, snapshotHash, sequence, secret });
		raffle.Close(actorId, sequence, snapshot, snapshotHash, payload, Hash(payload), secret, now);
	}
	public string Hash(string payload) => Convert.ToHexString(SHA256.HashData(Encoding.UTF8.GetBytes(payload)));
}
