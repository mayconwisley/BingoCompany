import { useCallback, useState } from "react";
import { Link } from "react-router-dom";
import { raffleApi, RaffleManualRegistration, RaffleIssuedNumbersTable } from "../../features/number-raffles";
import type { PrintedNumberRequest } from "../../features/number-raffles";
import { useAsyncResource } from "../../shared/hooks/useAsyncResource";
import { useAsyncAction } from "../../shared/hooks/useAsyncAction";
import { FeedbackMessage } from "../../shared/ui/FeedbackMessage";
import { PageState } from "../../shared/ui/PageState";

type Props = { code: string; maximum: number; registrationOpen: boolean; onChanged: () => Promise<void> };
export function RaffleParticipantsPanel({ code, maximum, registrationOpen, onChanged }: Props) {
	const [page, setPage] = useState(1);
	const data = useAsyncResource(useCallback(() => raffleApi.issued(code, page), [code, page]));
	const action = useAsyncAction();
	const issue = async (request: PrintedNumberRequest) => {
		const result = await action.execute(() => raffleApi.issuePrinted(code, request), "Números emitidos e registrados na auditoria.");
		if (result) {
			await data.reload();
			await onChanged();
			return true;
		}
		return false;
	};
	const participants = [
		...new Map(
			(data.data ?? [])
				.filter((ticket) => ticket.isPrinted)
				.map((ticket) => [ticket.participantId, { id: ticket.participantId, name: ticket.participantName }])
		).values()
	];
	return (
		<section className="panel">
			<h2>Participantes e números</h2>
			<RaffleManualRegistration
				key={maximum}
				maximum={maximum}
				disabled={!registrationOpen || action.isPending}
				participants={participants}
				onIssue={issue}
			/>
			{!registrationOpen && <p>A emissão está encerrada. Os comprovantes existentes continuam disponíveis para impressão.</p>}
			<FeedbackMessage error={action.error} success={action.success} />
			<PageState loading={data.loading} error={data.error} onRetry={data.reload} />
			<div className="actions">
				<button
					type="button"
					onClick={() => {
						void data.reload();
					}}
				>
					Atualizar números
				</button>
				<Link to={`/admin/sorteios/${code}/impressao`} target="_blank" rel="noopener noreferrer">
					Abrir impressão de números
				</Link>
			</div>
			{data.data && <RaffleIssuedNumbersTable code={code} tickets={data.data} />}
			<nav className="pagination" aria-label="Paginação de números emitidos">
				<button disabled={page === 1 || data.loading} onClick={() => setPage(page - 1)}>
					Página anterior
				</button>
				<span>Página {page}</span>
				<button disabled={data.loading || data.data?.length !== 100} onClick={() => setPage(page + 1)}>
					Próxima página
				</button>
			</nav>
		</section>
	);
}
