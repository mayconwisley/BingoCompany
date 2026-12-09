using BingoCompany.Application.Interfaces;
using Microsoft.AspNetCore.SignalR;
using Microsoft.Extensions.Logging;

namespace BingoCompany.Infrastructure.NumberRaffles;

public sealed class NumberRaffleNotifier(IHubContext<NumberRaffleHub> hub, ILogger<NumberRaffleNotifier> logger) : INumberRaffleNotifier
{
	public async Task Changed(Guid raffleId, CancellationToken cancellationToken)
	{
		try
		{
			await hub.Clients.Group($"raffle:{raffleId}").SendAsync("RaffleChanged", cancellationToken);
		}
		catch (Exception exception) when (exception is not OperationCanceledException)
		{
			logger.LogWarning(exception, "Sorteio {RaffleId} persistido; 		 falha ao notificar clientes.", raffleId);
	    }
	}
}
