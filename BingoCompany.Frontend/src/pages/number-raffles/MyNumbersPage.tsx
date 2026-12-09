import { useCallback, useState } from "react";
import { Link } from "react-router-dom";
import { raffleApi, raffleStatusLabel } from "../../features/number-raffles";
import { useSession } from "../../shared/auth/SessionContext";
import { useAsyncResource } from "../../shared/hooks/useAsyncResource";
import { AppShell } from "../../shared/ui/AppShell";
import { PageState } from "../../shared/ui/PageState";

export function MyNumbersPage() {
	const { session } = useSession();
	const [page, setPage] = useState(1);
	const participant = session?.accountType === "participant";
	const numbers = useAsyncResource(useCallback(() => (participant ? raffleApi.mine(page) : Promise.resolve([])), [participant, page]));
	return (
		<AppShell>
			<main className="join">
				<h1>Meus números</h1>
				{!participant ? (
					<Link to="/minhas-cartelas?returnTo=%2Fmeus-numeros">Entrar como participante</Link>
				) : (
					<>
						<PageState loading={numbers.loading} error={numbers.error} onRetry={numbers.reload} />
						{numbers.data?.length === 0 && (
							<p>Nenhum número nesta página. Leia o QR Code compartilhado pela organização para participar.</p>
						)}
						{numbers.data?.map((n) => (
							<article className="panel" key={n.publicCode}>
								<h2>
									<Link to={`/sorteios/${n.publicCode}`}>{n.raffleName}</Link>
								</h2>
								<p>
									Números: <strong>{(n.numbers ?? [n.number]).join(", ")}</strong> · {raffleStatusLabel[n.status]}
								</p>
							</article>
						))}
						<nav className="pagination" aria-label="Paginação de números">
							<button disabled={page === 1} onClick={() => setPage(page - 1)}>
								Página anterior
							</button>
							<span>Página {page}</span>
							<button disabled={numbers.data?.length !== 20} onClick={() => setPage(page + 1)}>
								Próxima página
							</button>
						</nav>
					</>
				)}
			</main>
		</AppShell>
	);
}
