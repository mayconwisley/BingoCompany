using BingoCompany.Application.NumberRaffles;
using BingoCompany.Domain.NumberRaffles;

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
	Task<RaffleView?> Configure(string code, Guid companyId, Guid actorId, ConfigureNumberRaffle request, CancellationToken cancellationToken);
	Task<IReadOnlyCollection<RaffleIssuedTicket>?> IssuePrinted(string code, Guid companyId, Guid actorId, IssuePrintedRaffleNumbers request, CancellationToken cancellationToken);
	Task<IReadOnlyCollection<RaffleIssuedTicket>> IssuedTickets(string code, Guid companyId, Guid? participantId, int page, CancellationToken cancellationToken);
	Task<IReadOnlyCollection<RafflePrintedNumberView>?> GeneratePrinted(string code, Guid companyId, Guid actorId, GeneratePrintedRaffleNumbers request, CancellationToken cancellationToken);
	Task<RaffleIssuedTicket?> RegisterPrinted(string code, Guid companyId, Guid actorId, RegisterPrintedRaffleNumber request, CancellationToken cancellationToken);
	Task<IReadOnlyCollection<RafflePrintedNumberView>> PrintedNumbers(string code, Guid companyId, Guid? batchId, Guid? participantId, int page, CancellationToken cancellationToken);
	Task<RaffleView?> Execute(string code, Guid companyId, Guid actorId, string action, Guid requestId, int expectedPosition, Guid extractionId, string? reason, CancellationToken cancellationToken);
}
