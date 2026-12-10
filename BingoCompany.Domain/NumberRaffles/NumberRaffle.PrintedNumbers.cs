namespace BingoCompany.Domain.NumberRaffles;

public sealed partial class NumberRaffle
{
	private readonly List<RafflePrintedNumber> _printedNumbers = [];
	public IReadOnlyCollection<RafflePrintedNumber> PrintedNumbers => _printedNumbers;
	public IReadOnlyCollection<RafflePrintedNumber> GeneratePrinted(Guid actorId, Guid requestId, IReadOnlyCollection<int> numbers, DateTimeOffset now)
	{
		if (requestId == Guid.Empty) throw new ArgumentException("Informe o identificador da geração.");
		var repeated = _printedNumbers.Where(item => item.GenerationRequestId == requestId).OrderBy(item => item.Number).ToArray();
		if (repeated.Length > 0)
		{
			if (repeated.Length != numbers.Count) throw new InvalidOperationException("A geração já foi realizada com outra quantidade.");
			return repeated;
		}
		Require(NumberRaffleStatus.RegistrationOpen);
		if (numbers.Count is < 1 or > 1000) throw new ArgumentException("Gere de 1 a 1000 números por lote.");
		var unavailable = _tickets.Select(item => item.Number).Concat(_printedNumbers.Select(item => item.Number)).ToHashSet();
		if (numbers.Distinct().Count() != numbers.Count || numbers.Any(number => number < Minimum || number > Maximum || unavailable.Contains(number))) throw new InvalidOperationException("O lote contém números indisponíveis.");
		var batch = numbers.Select(number => new RafflePrintedNumber(Id, requestId, number, now)).ToArray();
		_printedNumbers.AddRange(batch);
		Record(actorId, "PrintedNumbersGenerated", $"Lote com {batch.Length} número(s) reservado para impressão. Aguardando registro e ativação.", now);
		return batch.OrderBy(item => item.Number).ToArray();
	}
	public RaffleTicket RegisterPrinted(Guid actorId, string reference, string name, Guid? participantId, DateTimeOffset now)
	{
		if (string.IsNullOrWhiteSpace(reference) || reference.Length > 200) throw new ArgumentException("Leia o QR Code ou informe o código do número impresso.");
		var parts = reference.Trim().Split(':');
		var code = reference.Trim();
		if (parts.Length > 1)
		{
			if (parts.Length != 4 || parts[0] != "RAFFLE" || !Guid.TryParseExact(parts[1], "N", out var raffleId) || raffleId != Id) throw new ArgumentException("O QR Code não pertence a este sorteio.");
			code = parts[2];
		}
		var printed = _printedNumbers.SingleOrDefault(item => item.Code == code.ToUpperInvariant()) ?? throw new InvalidOperationException("Número impresso não encontrado neste sorteio.");
		if (parts.Length == 4 && (!int.TryParse(parts[3], out var number) || number != printed.Number)) throw new ArgumentException("O QR Code contém um número inválido.");
		if (string.IsNullOrWhiteSpace(name) || name.Trim().Length > 160) throw new ArgumentException("Informe um nome de até 160 caracteres.");
		if (printed.TicketId.HasValue)
		{
			var registered = _tickets.Single(item => item.Id == printed.TicketId);
			if (registered.ParticipantName != name.Trim() || (participantId.HasValue && registered.ParticipantId != participantId)) throw new InvalidOperationException("Este número já foi registrado para outro participante.");
			return registered;
		}
		Require(NumberRaffleStatus.RegistrationOpen);
		var existing = participantId.HasValue ? _tickets.FirstOrDefault(item => item.ParticipantId == participantId && !item.AccountId.HasValue) : null;
		if (participantId.HasValue && existing is null) throw new InvalidOperationException("Participante presencial não encontrado neste sorteio.");
		var identity = existing?.ParticipantId ?? Guid.CreateVersion7();
		if (_tickets.Count(item => item.ParticipantId == identity) >= NumbersPerParticipant) throw new InvalidOperationException("O participante já recebeu a quantidade máxima de números.");
		var ticket = new RaffleTicket(Id, null, existing?.ParticipantName ?? name.Trim(), printed.Number, now, identity, printed.Id);
		_tickets.Add(ticket);
		printed.Activate(ticket.Id, now);
		Record(actorId, "PrintedNumberRegistered", $"Número {printed.Number} registrado e ativado. Comprovante {printed.Code}.", now);
		return ticket;
	}
}
