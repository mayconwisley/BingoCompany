import { useCallback, useState } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import { raffleApi, useRaffle } from "../../features/number-raffles";
import { useAsyncResource } from "../../shared/hooks/useAsyncResource";
import { AppShell } from "../../shared/ui/AppShell";
import { PageState } from "../../shared/ui/PageState";
import "./printRaffleNumbers.css";

export function PrintRaffleNumbersPage() {
	const { publicCode = "" } = useParams();
	const [query] = useSearchParams();
	const participantId = query.get("participantId") ?? undefined;
	const [page, setPage] = useState(1);
	const raffle = useRaffle(publicCode);
	const tickets = useAsyncResource(
		useCallback(() => raffleApi.issued(publicCode, page, participantId), [publicCode, page, participantId])
	);
	const currentRaffle = raffle.data;
	return (
		<AppShell>
			<main className="raffle-print-page">
				<header className="pagehead raffle-print-actions">
					<div>
						<h1>Comprovantes de números</h1>
						<p>Impressão da página atual, com até 100 comprovantes.</p>
						<Link to={`/admin/sorteios/${publicCode}`}>Voltar ao sorteio</Link>
					</div>
					<button
						className="primary"
						disabled={tickets.loading || !!tickets.error || !tickets.data?.length}
						onClick={() => window.print()}
					>
						Imprimir / salvar PDF
					</button>
				</header>
				<PageState loading={tickets.loading || raffle.loading} error={tickets.error ?? raffle.error} />
				{currentRaffle && tickets.data && (
					<div className="raffle-print-grid">
						{tickets.data.map((ticket) => (
							<article className="raffle-print-ticket" key={ticket.ticketId}>
								<header>
									<strong>{currentRaffle.name}</strong>
									<span>Comprovante de participação</span>
								</header>
								<p>{ticket.participantName}</p>
								<strong className="raffle-print-number">{ticket.number}</strong>
								<p>{ticket.isPrinted ? "Emissão presencial" : "Emissão digital"}</p>
								<small>
									Código do evento: {publicCode}
									<br />
									Comprovante: {ticket.ticketId}
								</small>
								<p>Guarde este número até o sorteio. A validação e o resultado são registrados pela organização.</p>
							</article>
						))}
					</div>
				)}
				<nav className="pagination raffle-print-actions" aria-label="Paginação de comprovantes">
					<button disabled={page === 1} onClick={() => setPage(page - 1)}>
						Página anterior
					</button>
					<span>Página {page}</span>
					<button disabled={tickets.data?.length !== 100} onClick={() => setPage(page + 1)}>
						Próxima página
					</button>
				</nav>
			</main>
		</AppShell>
	);
}
