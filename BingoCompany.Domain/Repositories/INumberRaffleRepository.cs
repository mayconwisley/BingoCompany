using BingoCompany.Domain.Entities;
using BingoCompany.Domain.NumberRaffles;

namespace BingoCompany.Domain.Repositories;

public interface INumberRaffleRepository
{
	Task Add(NumberRaffle raffle, CancellationToken cancellationToken);
	Task<RafflePublicState?> ReadPublic(string publicCode, CancellationToken cancellationToken);
	Task<RaffleParticipation?> ReadTicket(string publicCode, Guid accountId, CancellationToken cancellationToken);
	Task<IReadOnlyCollection<NumberRaffle>> List(Guid companyId, int page, int pageSize, CancellationToken cancellationToken);
	Task<IReadOnlyCollection<NumberRaffle>> ListForParticipant(Guid accountId, int page, int pageSize, CancellationToken cancellationToken);
	Task<IReadOnlyCollection<RaffleAuditEntry>> GetAudit(string publicCode, int page, int pageSize, CancellationToken cancellationToken);
	Task<IReadOnlyCollection<RaffleIssuedTicket>> ReadIssuedTickets(string code, Guid companyId, Guid? participantId, int page, CancellationToken cancellationToken);
	Task<IReadOnlyCollection<RafflePrintedNumberView>> ReadPrintedNumbers(string code, Guid companyId, Guid? batchId, Guid? participantId, int page, CancellationToken cancellationToken);
	Task<ParticipantAccount?> GetAccount(Guid accountId, CancellationToken cancellationToken);
	Task<T?> Update<T>(string publicCode, Guid? companyId, Func<NumberRaffle, T> change, CancellationToken cancellationToken) where T : class;
}
