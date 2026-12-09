using BingoCompany.Application.NumberRaffles;

namespace BingoCompany.Application.Interfaces;

public interface INumberRaffleService
{
	Task<RaffleSummary> Create(Guid companyId, Guid actorId, CreateNumberRaffle request, CancellationToken cancellationToken);
	Task<IReadOnlyCollection<RaffleSummary>> List(Guid companyId, int page, CancellationToken cancellationToken);
	Task<IReadOnlyCollection<MyRaffleNumber>> Mine(Guid accountId, int page, CancellationToken cancellationToken);
	Task<RaffleView?> Get(string code, CancellationToken cancellationToken);
	Task<IReadOnlyCollection<RaffleAuditView>> Audit(string code, int page, CancellationToken cancellationToken);
	Task<MyRaffleNumber?> GetTicket(string code, Guid accountId, CancellationToken cancellationToken);
	Task<MyRaffleNumber?> Join(string code, Guid accountId, CancellationToken cancellationToken);
	Task<RaffleView?> Execute(string code, Guid companyId, Guid actorId, string action, Guid requestId, int expectedPosition, Guid extractionId, string? reason, CancellationToken cancellationToken);
}
