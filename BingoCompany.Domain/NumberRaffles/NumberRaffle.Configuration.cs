namespace BingoCompany.Domain.NumberRaffles;

public sealed partial class NumberRaffle
{
	public void Configure(Guid actorId, string name, int numbersPerParticipant, bool allowRepeatWinners, IReadOnlyCollection<RafflePrizeDefinition> prizes, int expectedRevision, DateTimeOffset now)
	{
		Require(NumberRaffleStatus.RegistrationOpen);
		if (expectedRevision != ConfigurationRevision) throw new InvalidOperationException("A configuração foi atualizada. Recarregue antes de salvar.");
		SetConfiguration(name, numbersPerParticipant, allowRepeatWinners, prizes);
		ConfigurationRevision++;
		Record(actorId, "ConfigurationUpdated", $"Prêmios e ordem atualizados. {numbersPerParticipant} número(s) por participante. Repetição de ganhador: {allowRepeatWinners}.", now);
	}
	private void SetConfiguration(string name, int quantity, bool repeat, IReadOnlyCollection<RafflePrizeDefinition> definitions)
	{
		if (string.IsNullOrWhiteSpace(name) || name.Trim().Length > 150) throw new ArgumentException("Informe um nome de até 150 caracteres.");
		if (quantity is < 1 or > MaximumNumbersPerParticipant || quantity > (long)Maximum - Minimum + 1) throw new ArgumentException("Informe de 1 a 100 números por participante, respeitando a capacidade do intervalo.");
		if (_tickets.GroupBy(ticket => ticket.ParticipantId).Any(group => group.Count() > quantity)) throw new InvalidOperationException("O limite não pode ser menor que os números já emitidos para um participante.");
		if (definitions.Any(prize => prize is null)) throw new ArgumentException("Informe uma definição válida para cada prêmio.");
		var ordered = definitions.OrderBy(prize => prize.Position).ToArray();
		if (ordered.Length is < 1 or > MaximumPrizes || ordered.Length > (long)Maximum - Minimum + 1 || !ordered.Select(prize => prize.Position).SequenceEqual(Enumerable.Range(1, ordered.Length))) throw new ArgumentException("Informe de 1 a 100 prêmios em ordem contínua, respeitando a capacidade do intervalo.");
		if (ordered.Sum(prize => (long)(prize.ImageDataUrl?.Length ?? 0)) > 11_200_000) throw new ArgumentException("As fotos dos prêmios devem ocupar até 8 MB no total.");
		var prizes = ordered.Select(definition => new RafflePrize(Id, definition)).ToArray();
		Name = name.Trim();
		NumbersPerParticipant = quantity;
		AllowRepeatWinners = repeat;
		Prizes = prizes.Select(prize => prize.Name).ToArray();
		_prizeDetails.Clear();
		_prizeDetails.AddRange(prizes);
	}
}
