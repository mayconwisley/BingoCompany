namespace BingoCompany.Application.Interfaces;

public interface INumberRaffleNotifier
{
	Task Changed(Guid raffleId, CancellationToken cancellationToken);
}
