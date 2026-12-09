namespace BingoCompany.Domain.NumberRaffles;

public sealed partial class NumberRaffle
{
	public const int MaximumCapacity = 10_000;
	public const int MaximumPrizes = 100;
	private string[] _prizes = [];
	private int[] _drawSequence = [];
	private readonly List<RafflePrize> _prizeDetails = [];
	private readonly List<RaffleTicket> _tickets = [];
	private readonly List<RaffleExtraction> _extractions = [];
	private readonly List<RaffleAuditEntry> _audit = [];
	private NumberRaffle() { }
	public NumberRaffle(Guid companyId, Guid actorId, string name, int minimum, int maximum, IReadOnlyCollection<string> prizes, string publicCode, DateTimeOffset now, int numbersPerParticipant = 1, bool allowRepeatWinners = false, IReadOnlyCollection<RafflePrizeDefinition>? prizeDetails = null)
	{
		if (companyId == Guid.Empty || actorId == Guid.Empty) throw new ArgumentException("Informe a empresa e o responsável pelo sorteio.");
		if (string.IsNullOrWhiteSpace(name) || name.Trim().Length > 150) throw new ArgumentException("Informe um nome de até 150 caracteres.");
		if (minimum < 1 || maximum < minimum || (long)maximum - minimum + 1 > MaximumCapacity) throw new ArgumentException("Informe um intervalo positivo com até 10000 números.");
		if (prizes.Count is < 1 or > MaximumPrizes || prizes.Count > (long)maximum - minimum + 1 || prizes.Any(p => string.IsNullOrWhiteSpace(p) || p.Trim().Length > 150)) throw new ArgumentException("Informe de 1 a 100 prêmios de até 150 caracteres, respeitando a capacidade do intervalo.");
		if (string.IsNullOrWhiteSpace(publicCode)) throw new ArgumentException("Informe o código público do sorteio.");
		Id = Guid.CreateVersion7();
		CompanyId = companyId;
		Name = name.Trim();
		Minimum = minimum;
		Maximum = maximum;
		Prizes = prizes.Select(p => p.Trim()).ToArray();
		PublicCode = publicCode;
		CreatedAt = now;
		SetConfiguration(name, numbersPerParticipant, allowRepeatWinners, prizeDetails ?? prizes.Select((prize, index) => new RafflePrizeDefinition(index + 1, prize)).ToArray());
		Record(actorId, "Created", $"Sorteio criado. {NumbersPerParticipant} número(s) por participante. Repetição de ganhador: {AllowRepeatWinners}.", now);
	}
	public const int MaximumNumbersPerParticipant = 100;
	public int ConfigurationRevision { get; private set; }
	public int NumbersPerParticipant { get; private set; } = 1;
	public bool AllowRepeatWinners { get; private set; }
	public IReadOnlyCollection<RafflePrize> PrizeDetails => _prizeDetails;
	public Guid Id { get; private set; }
	public int LastAuditSequence { get; private set; }
	public Guid CompanyId { get; private set; }
	public string Name { get; private set; } = null!;
	public string PublicCode { get; private set; } = null!;
	public int Minimum { get; private set; }
	public int Maximum { get; private set; }
	public string[] Prizes
	{
		get => _prizes.ToArray();
		private set => _prizes = value.ToArray();
	}
	public NumberRaffleStatus Status { get; private set; } = NumberRaffleStatus.RegistrationOpen;
	public DateTimeOffset CreatedAt { get; private set; }
	public DateTimeOffset? ClosedAt { get; private set; }
	public string? SnapshotPayload { get; private set; }
	public string? SnapshotHash { get; private set; }
	public string? SequenceHash { get; private set; }
	public string? CommitmentPayload { get; private set; }
	public string? VerificationSecret { get; private set; }
	public int[] DrawSequence
	{
		get => _drawSequence.ToArray();
		private set => _drawSequence = value.ToArray();
	}
	public IReadOnlyCollection<RaffleTicket> Tickets => _tickets;
	public IReadOnlyCollection<RaffleExtraction> Extractions => _extractions;
	public IReadOnlyCollection<RaffleAuditEntry> Audit => _audit;
	public void Close(Guid actorId, int[] sequence, string snapshotPayload, string snapshotHash, string payload, string hash, string secret, DateTimeOffset now)
	{
		Require(NumberRaffleStatus.RegistrationOpen);
		if ((AllowRepeatWinners ? _tickets.Count : _tickets.Select(t => t.ParticipantId).Distinct().Count()) < Prizes.Length) throw new InvalidOperationException("Não há participantes elegíveis suficientes para os prêmios e a regra de repetição configurada.");
		if (!sequence.Order().SequenceEqual(_tickets.Select(t => t.Number).Order())) throw new InvalidOperationException("A sequência deve conter exatamente os números distribuídos, sem repetição.");
		if (new[] { snapshotPayload, snapshotHash, payload, hash, secret }.Any(string.IsNullOrWhiteSpace)) throw new ArgumentException("O compromisso de auditoria está incompleto.");
		DrawSequence = sequence.ToArray();
		SnapshotPayload = snapshotPayload;
		SnapshotHash = snapshotHash;
		CommitmentPayload = payload;
		SequenceHash = hash;
		VerificationSecret = secret;
		ClosedAt = now;
		Status = NumberRaffleStatus.Closed;
		Record(actorId, "RegistrationClosed", $"Inscrições encerradas com {_tickets.Count} números. Snapshot SHA-256: {snapshotHash}. Sequência SHA-256: {hash}.", now);
	}
	public void Start(Guid actorId, DateTimeOffset now)
	{
		Require(NumberRaffleStatus.Closed);
		Status = NumberRaffleStatus.Drawing;
		Record(actorId, "Started", "Sorteio iniciado com elegibilidade e sequência congeladas.", now);
	}
	public RaffleExtraction Draw(Guid actorId, Guid requestId, int expectedPosition, DateTimeOffset now)
	{
		var existing = _extractions.SingleOrDefault(e => e.RequestId == requestId);
		if (existing is not null) return existing;
		Require(NumberRaffleStatus.Drawing);
		if (requestId == Guid.Empty) throw new ArgumentException("Informe o identificador da operação.");
		if (expectedPosition != _extractions.Count + 1) throw new InvalidOperationException("O sorteio foi atualizado. Recarregue antes de extrair.");
		if (_extractions.Any(e => !e.RevealedAt.HasValue)) throw new InvalidOperationException("Revele o vencedor atual antes da próxima extração.");
		if (_extractions.Count >= Prizes.Length) throw new InvalidOperationException("Todos os prêmios já foram sorteados.");
		var usedNumbers = _extractions.Select(item => item.Number).ToHashSet();
		var participantsByNumber = _tickets.ToDictionary(ticket => ticket.Number, ticket => ticket.ParticipantId);
		var previousWinners = _extractions.Select(item => participantsByNumber[item.Number]).ToHashSet();
		var next = DrawSequence.FirstOrDefault(number => !usedNumbers.Contains(number) && (AllowRepeatWinners || !previousWinners.Contains(participantsByNumber[number])));
		if (next == 0) throw new InvalidOperationException("Não há participantes elegíveis para o próximo prêmio.");
		var extraction = new RaffleExtraction(Id, requestId, expectedPosition, next, Prizes[_extractions.Count], now, _prizeDetails.SingleOrDefault(prize => prize.Position == expectedPosition)?.ImageDataUrl);
		_extractions.Add(extraction);
		Record(actorId, "NumberDrawn", $"Extração {extraction.Position}: número {extraction.Number}.", now);
		return extraction;
	}
	public void Reveal(Guid actorId, Guid extractionId, DateTimeOffset now)
	{
		var extraction = _extractions.SingleOrDefault(e => e.Id == extractionId) ?? throw new InvalidOperationException("Extração não encontrada neste sorteio.");
		if (extraction.RevealedAt.HasValue) return;
		Require(NumberRaffleStatus.Drawing);
		extraction.Reveal(now);
		Record(actorId, "WinnerRevealed", $"Vencedor do prêmio {extraction.Position} revelado. Número {extraction.Number}.", now);
		if (_extractions.Count == Prizes.Length)
		{
			Status = NumberRaffleStatus.Finished;
			Record(actorId, "Finished", "Sorteio concluído. Comprovante de verificação liberado.", now);
		}
	}
	public void Cancel(Guid actorId, string reason, DateTimeOffset now)
	{
		if (Status is NumberRaffleStatus.Finished or NumberRaffleStatus.Cancelled) throw new InvalidOperationException("Este sorteio já foi encerrado.");
		if (string.IsNullOrWhiteSpace(reason) || reason.Trim().Length > 500) throw new ArgumentException("Informe um motivo de cancelamento de até 500 caracteres.");
		Status = NumberRaffleStatus.Cancelled;
		Record(actorId, "Cancelled", reason.Trim(), now);
	}
	private void Require(NumberRaffleStatus expected)
	{
		if (Status != expected) throw new InvalidOperationException("Esta ação não está disponível no estado atual do sorteio.");
	}
	private void Record(Guid actorId, string action, string details, DateTimeOffset now)
	{
		LastAuditSequence = checked(LastAuditSequence + 1);
		_audit.Add(new RaffleAuditEntry(Id, actorId, LastAuditSequence, action, details, now));
	}
}
