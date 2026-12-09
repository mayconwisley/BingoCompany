import { useCallback, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { raffleApi, RaffleBoard, useRaffle, verifyRaffle } from "../../features/number-raffles";
import { useAsyncResource } from "../../shared/hooks/useAsyncResource";
import { AppShell } from "../../shared/ui/AppShell";
import { PageState } from "../../shared/ui/PageState";

export function NumberRaffleAuditPage() {
	const { publicCode = "" } = useParams();
	const raffle = useRaffle(publicCode);
	const [page, setPage] = useState(1);
	const [verification, setVerification] = useState("");
	const [checking, setChecking] = useState(false);
	const entries = useAsyncResource(useCallback(() => raffleApi.audit(publicCode, page), [publicCode, page]));
	const verify = async () => {
		if (!raffle.data) return;
		setChecking(true);
		try {
			setVerification(
				(await verifyRaffle(raffle.data))
					? "Comprovante válido: hashes, elegibilidade e extrações conferem."
					: "Comprovante inválido: os dados não correspondem ao compromisso publicado."
			);
		} catch {
			setVerification("Não foi possível verificar neste navegador. Use uma conexão HTTPS e tente novamente.");
		} finally {
			setChecking(false);
		}
	};
	return (
		<AppShell>
			<main className="admin-page raffle-layout">
				<h1>Auditoria do sorteio</h1>
				<Link to={`/sorteios/${publicCode}`}>Voltar ao sorteio</Link>
				<PageState loading={raffle.loading} error={raffle.error} onRetry={raffle.reload} />
				{raffle.data && (
					<>
						<RaffleBoard raffle={raffle.data} />
						<section className="panel">
							<h2>Comprovante verificável</h2>
							<p>
								Distribuição de até {raffle.data.numbersPerParticipant} número(s) por participante. Somente números
								distribuídos concorrem.{" "}
								{raffle.data.allowRepeatWinners
									? "O participante pode ganhar novamente com outro número."
									: "Cada participante pode ganhar uma única vez."}
							</p>
							<p>
								Os hashes usam SHA-256 sobre os bytes UTF-8 dos textos JSON exatos abaixo, sem reformatação. Compare o hash
								da sequência com aquele publicado antes da primeira extração.
							</p>
							<p className="raffle-hash">
								Hash do snapshot: {raffle.data.snapshotHash ?? "Disponível ao encerrar a distribuição"}
							</p>
							{raffle.data.snapshotPayload && (
								<details>
									<summary>Snapshot público de elegibilidade</summary>
									<pre className="raffle-proof">{raffle.data.snapshotPayload}</pre>
								</details>
							)}
							{raffle.data.verificationPayload ? (
								<>
									<details>
										<summary>Sequência e segredo de verificação</summary>
										<pre className="raffle-proof">{raffle.data.verificationPayload}</pre>
									</details>
									<button
										disabled={checking}
										onClick={() => {
											void verify();
										}}
									>
										Verificar comprovante
									</button>
									<p role="status">{verification}</p>
									<a
										download={`sorteio-${publicCode}.json`}
										href={`data:application/json;charset=utf-8,${encodeURIComponent(JSON.stringify(raffle.data, null, 2))}`}
									>
										Baixar comprovante
									</a>
								</>
							) : (
								<p>A sequência e o segredo serão publicados ao finalizar ou cancelar o sorteio.</p>
							)}
							<h3>Resultados</h3>
							<ol>
								{raffle.data.extractions.map((e) => (
									<li key={e.id}>
										{e.prize}: número {e.number} — {e.winnerName ?? "Vencedor ainda não revelado"}
									</li>
								))}
							</ol>
						</section>
					</>
				)}
				<section className="panel">
					<h2>Histórico de ações</h2>
					<PageState loading={entries.loading} error={entries.error} onRetry={entries.reload} />
					<button
						onClick={() => {
							void entries.reload();
						}}
					>
						Atualizar histórico
					</button>
					<ol>
						{entries.data?.map((e) => (
							<li key={e.id}>
								<time dateTime={e.occurredAt}>{new Date(e.occurredAt).toLocaleString("pt-BR")}</time> — {e.details}
							</li>
						))}
					</ol>
					<nav className="pagination" aria-label="Paginação da auditoria">
						<button disabled={page === 1} onClick={() => setPage(page - 1)}>
							Página anterior
						</button>
						<span>Página {page}</span>
						<button disabled={entries.data?.length !== 50} onClick={() => setPage(page + 1)}>
							Próxima página
						</button>
					</nav>
				</section>
			</main>
		</AppShell>
	);
}
