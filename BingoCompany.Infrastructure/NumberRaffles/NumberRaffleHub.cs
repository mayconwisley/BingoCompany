using Microsoft.AspNetCore.SignalR;

namespace BingoCompany.Infrastructure.NumberRaffles;

public sealed class NumberRaffleHub : Hub
{
	public Task JoinRaffle(Guid raffleId) => Groups.AddToGroupAsync(Context.ConnectionId, $"raffle:{raffleId}", Context.ConnectionAborted);
}
