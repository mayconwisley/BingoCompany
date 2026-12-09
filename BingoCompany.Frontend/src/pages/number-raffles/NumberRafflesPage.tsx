import { useCallback, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { CreateRaffleForm, raffleApi, raffleStatusLabel } from "../../features/number-raffles";
import type { RaffleDraft } from "../../features/number-raffles";
import { useAsyncResource } from "../../shared/hooks/useAsyncResource";
import { useAsyncAction } from "../../shared/hooks/useAsyncAction";
import { AppShell } from "../../shared/ui/AppShell";
import { PageState } from "../../shared/ui/PageState";
import { FeedbackMessage } from "../../shared/ui/FeedbackMessage";

export function NumberRafflesPage() {
	const navigate = useNavigate();
	const [page, setPage] = useState(1);
	const raffles = useAsyncResource(useCallback(() => raffleApi.list(page), [page]));
	const action = useAsyncAction();
	const create = async (draft: RaffleDraft) => {
		const result = await action.execute(() => raffleApi.create(draft));
		if (result) navigate(`/admin/sorteios/${result.publicCode}`);
	};
	return (
		<AppShell>
			<main className="admin-page raffle-layout">
				<header className="pagehead">
					<div>
						<h1>Sorteios de números</h1>
						<Link to="/admin">Eventos de bingo</Link>
					</div>
				</header>
				<CreateRaffleForm pending={action.isPending} onCreate={create} />
				<FeedbackMessage error={action.error} />
				<PageState loading={raffles.loading} error={raffles.error} onRetry={raffles.reload} />
				<section className="panel">
					<h2>Seus sorteios</h2>
					{raffles.data?.length === 0 && <p>Nenhum sorteio nesta página.</p>}
					{raffles.data?.map((r) => (
						<article key={r.id}>
							<h3>
								<Link to={`/admin/sorteios/${r.publicCode}`}>{r.name}</Link>
							</h3>
							<p>
								{raffleStatusLabel[r.status]} · {r.minimum} a {r.maximum}
							</p>
						</article>
					))}
					<nav className="pagination" aria-label="Paginação de sorteios">
						<button disabled={page === 1} onClick={() => setPage(page - 1)}>
							Página anterior
						</button>
						<span>Página {page}</span>
						<button disabled={raffles.data?.length !== 20} onClick={() => setPage(page + 1)}>
							Próxima página
						</button>
					</nav>
				</section>
			</main>
		</AppShell>
	);
}
