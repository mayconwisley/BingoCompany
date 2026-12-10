namespace BingoCompany.Domain.NumberRaffles;

public sealed partial class NumberRaffle
{
	public RaffleTicket Assign(Guid accountId, string name, int number, DateTimeOffset now)
	{
		var existing = _tickets.FirstOrDefault(ticket => ticket.AccountId == accountId);
		if (existing is not null) return existing;
		return AssignBatch(accountId, Guid.CreateVersion7(), accountId, name, [number], now).Single();
	}
	public IReadOnlyCollection<RaffleTicket> AssignBatch(Guid actorId, Guid requestId, Guid? accountId, string name, IReadOnlyCollection<int> numbers, DateTimeOffset now, Guid? existingParticipantId = null)
	{
		if (requestId == Guid.Empty) throw new ArgumentException("Informe o identificador da emissão.");
		var repeated = _tickets.Where(ticket => ticket.IssueRequestId == requestId).ToArray();
		if (repeated.Length > 0)
		{
			if (repeated[0].AccountId != accountId || repeated[0].ParticipantName != name.Trim() || repeated.Length != numbers.Count || (existingParticipantId.HasValue && repeated[0].ParticipantId != existingParticipantId)) throw new InvalidOperationException("O identificador da emissão já foi usado com outros dados.");
			return repeated;
		}
		Require(NumberRaffleStatus.RegistrationOpen);
		if (string.IsNullOrWhiteSpace(name) || name.Trim().Length > 160 || accountId == Guid.Empty) throw new ArgumentException("Informe um participante válido com nome de até 160 caracteres.");
		var existing = accountId.HasValue ? _tickets.FirstOrDefault(ticket => ticket.AccountId == accountId) : _tickets.FirstOrDefault(ticket => ticket.ParticipantId == existingParticipantId);
		if (existingParticipantId.HasValue && (existing is null || existing.AccountId.HasValue)) throw new InvalidOperationException("Participante presencial não encontrado neste sorteio.");
		var participantId = existing?.ParticipantId ?? Guid.CreateVersion7();
		if (numbers.Count < 1 || _tickets.Count(ticket => ticket.ParticipantId == participantId) + numbers.Count > NumbersPerParticipant) throw new InvalidOperationException("A emissão ultrapassa a quantidade de números por participante.");
		if (numbers.Distinct().Count() != numbers.Count || numbers.Any(number => number < Minimum || number > Maximum || _tickets.Any(ticket => ticket.Number == number) || _printedNumbers.Any(item => item.Number == number))) throw new InvalidOperationException("Há números indisponíveis neste lote.");
		var batch = numbers.Select(number => new RaffleTicket(Id, accountId, existing?.ParticipantName ?? name.Trim(), number, now, participantId, requestId)).ToArray();
		_tickets.AddRange(batch);
		if (!accountId.HasValue) _printedNumbers.AddRange(batch.Select(ticket => new RafflePrintedNumber(Id, requestId, ticket.Number, now, ticket)));
		Record(actorId, "NumberAssigned", $"Lote com {batch.Length} número(s) emitido. Canal: {(accountId.HasValue ? "digital" : "presencial")}.", now);
		return batch;
	}
}
