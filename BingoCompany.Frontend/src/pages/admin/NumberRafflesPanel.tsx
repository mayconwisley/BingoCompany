import { useCallback, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { CreateRaffleForm, raffleApi, raffleStatusLabel } from "../../features/number-raffles";
import type { RaffleDraft } from "../../features/number-raffles";
import { useAsyncResource } from "../../shared/hooks/useAsyncResource";
import { useAsyncAction } from "../../shared/hooks/useAsyncAction";
import { PageState } from "../../shared/ui/PageState";
import { FeedbackMessage } from "../../shared/ui/FeedbackMessage";
import { AdminEventCard } from "./AdminEventCard";

const RafflesPerPage = 20;
export function NumberRafflesPanel() {
	const navigate = useNavigate();
	const [page, setPage] = useState(1);
	const raffles = useAsyncResource(useCallback(() => raffleApi.list(page), [page]));
	const action = useAsyncAction();
	const create = async (draft: RaffleDraft) => {
		const result = await action.execute(() => raffleApi.create(draft));
		if (result) navigate(`/admin/sorteios/${result.publicCode}`);
	};
	return (
		<>
			<div className="admin-modality-summary">
				<div>
					<p className="eyebrow">Números e prêmios</p>
					<h2>Sorteios de números</h2>
				</div>
				{raffles.data && (
					<div className="admin-event-count" aria-label={`${raffles.data.length} sorteios nesta página`}>
						<strong>{raffles.data.length}</strong>
						<span>nesta página</span>
					</div>
				)}
			</div>
			<CreateRaffleForm pending={action.isPending} onCreate={create} />
			<FeedbackMessage error={action.error} />
			<PageState loading={raffles.loading} error={raffles.error} onRetry={raffles.reload} />
			{raffles.data && (
				<section className="admin-events" aria-labelledby="admin-raffles-title">
					<div className="admin-section-heading">
						<div>
							<p className="eyebrow">Visão geral</p>
							<h2 id="admin-raffles-title">Seus sorteios</h2>
						</div>
						<span>Página {page}</span>
					</div>
					{raffles.data.length === 0 ? (
						<div className="admin-empty-state">
							<strong>Nenhum sorteio nesta página.</strong>
							<p>Crie um sorteio e compartilhe o QR Code para distribuir os números.</p>
						</div>
					) : (
						<div className="event-grid">
							{raffles.data.map((raffle) => (
								<AdminEventCard
									key={raffle.id}
									name={raffle.name}
									status={raffleStatusLabel[raffle.status]}
									category="Sorteio de números"
									publicCode={raffle.publicCode}
									createdAt={raffle.createdAt}
									details={
										<div>
											<dt>Intervalo de números</dt>
											<dd>
												{raffle.minimum} a {raffle.maximum}
											</dd>
										</div>
									}
									actions={
										<>
											<Link
												className="button primary event-primary-action"
												to={`/admin/sorteios/${raffle.publicCode}`}
											>
												Gerenciar sorteio
											</Link>
											{raffle.status === "Finished" || raffle.status === "Cancelled" ? (
												<button
													className="button"
													type="button"
													disabled
													title="O sorteio foi encerrado. Consulte os resultados na auditoria."
												>
													Abrir telão
												</button>
											) : (
												<Link
													className="button"
													to={`/sorteios/${raffle.publicCode}/telao`}
													target="_blank"
													rel="noopener noreferrer"
												>
													Abrir telão
												</Link>
											)}
											<Link className="button" to={`/admin/sorteios/${raffle.publicCode}/operador`}>
												Área do operador
											</Link>
											<Link className="button" to={`/sorteios/${raffle.publicCode}/auditoria`}>
												Auditoria
											</Link>
										</>
									}
								/>
							))}
						</div>
					)}
					{(page > 1 || raffles.data.length === RafflesPerPage) && (
						<nav className="pagination" aria-label="Paginação de sorteios">
							<button type="button" disabled={page === 1 || raffles.loading} onClick={() => setPage(page - 1)}>
								Página anterior
							</button>
							<span aria-live="polite">Página {page}</span>
							<button
								type="button"
								disabled={raffles.loading || raffles.data.length !== RafflesPerPage}
								onClick={() => setPage(page + 1)}
							>
								Próxima página
							</button>
						</nav>
					)}
				</section>
			)}
		</>
	);
}
