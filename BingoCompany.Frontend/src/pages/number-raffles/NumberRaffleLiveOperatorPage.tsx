import { useRef } from "react";
import { Link, useParams } from "react-router-dom";
import { raffleApi, raffleStatusLabel, RaffleControls, RaffleDrawPanel, useRaffle } from "../../features/number-raffles";
import type { RaffleAction } from "../../features/number-raffles";
import { AppShell } from "../../shared/ui/AppShell";
import { PageState } from "../../shared/ui/PageState";
import { FeedbackMessage } from "../../shared/ui/FeedbackMessage";
import { useAsyncAction } from "../../shared/hooks/useAsyncAction";
import "./raffleWorkspace.css";

export function NumberRaffleLiveOperatorPage() {
	const { publicCode = "" } = useParams();
	const raffle = useRaffle(publicCode);
	const action = useAsyncAction();
	const inFlight = useRef(false);
	const drawRequest = useRef<{ position: number; id: string } | null>(null);
	const execute = async (kind: RaffleAction, reason?: string) => {
		if (!raffle.data || inFlight.current) return;
		inFlight.current = true;
		const position = raffle.data.extractions.length + 1;
		if (!drawRequest.current || drawRequest.current.position !== position) drawRequest.current = { position, id: crypto.randomUUID() };
		try {
			await action.execute(
				() =>
					raffleApi.execute(publicCode, kind, {
						requestId: drawRequest.current?.id,
						expectedPosition: position,
						extractionId: raffle.data?.extractions.at(-1)?.id,
						reason
					}),
				kind === "begin" || kind === "start" ? "Evento iniciado. O sorteio está pronto para a primeira extração." : undefined
			);
			await raffle.reload();
		} finally {
			inFlight.current = false;
		}
	};
	const current = raffle.data;
	const last = current?.extractions.at(-1);
	return (
		<AppShell>
			<main className="event-setup raffle-workspace raffle-live-operator">
				<header className="pagehead">
					<div>
						<p className="eyebrow">Sorteio de números</p>
						<h1>Área do operador</h1>
						<p>{current?.name}</p>
					</div>
					<div className="actions">
						<Link className="button" to={`/admin/sorteios/${publicCode}`}>
							Voltar à preparação
						</Link>
						<Link className="button primary" target="_blank" rel="noopener noreferrer" to={`/sorteios/${publicCode}/telao`}>
							Abrir telão
						</Link>
					</div>
				</header>
				<PageState loading={raffle.loading} error={raffle.error} onRetry={raffle.reload} />
				<FeedbackMessage error={action.error} success={action.success} />
				{current && (
					<>
						<section className="raffle-operator-status" aria-label="Situação do evento">
							<span className="badge">{raffleStatusLabel[current.status]}</span>
							<span>
								<strong>{current.participantCount}</strong> participantes elegíveis
							</span>
							<span>
								<strong>{current.assignedCount}</strong> números ativos
							</span>
							<span>
								<strong>
									{current.extractions.filter((item) => item.revealedAt).length}/{current.prizes.length}
								</strong>{" "}
								prêmios revelados
							</span>
						</section>

						<div className="raffle-operation-grid">
							<RaffleDrawPanel raffle={current} />
							<RaffleControls
								raffle={current}
								pending={action.isPending}
								onAction={(kind, reason) => {
									void execute(kind, reason);
								}}
							/>
						</div>
						{current.status === "RegistrationOpen" && (
							<details className="raffle-operator-readiness">
								<summary>Conferir preparação do evento</summary>
								<div>
									<p className="eyebrow">Antes de iniciar</p>
									<h2>Confira a preparação do evento</h2>
								</div>
								<ul>
									<li>{current.prizes.length} prêmio(s) configurado(s) na ordem de sorteio.</li>
									<li>
										{current.allowRepeatWinners
											? `São necessários ao menos ${current.prizes.length} números ativos.`
											: `São necessários ao menos ${current.prizes.length} participantes diferentes.`}
									</li>
									<li>Números impressos sem registro não concorrem.</li>
									<li>Abra o telão antes de confirmar o início.</li>
								</ul>
								<Link to={`/admin/sorteios/${publicCode}`}>Revisar prêmios e distribuição</Link>
							</details>
						)}
						<section className="panel">
							<header className="raffle-panel-heading">
								<div>
									<p className="eyebrow">Acompanhamento</p>
									<h2>Prêmios e resultados</h2>
								</div>
							</header>
							<ol className="raffle-operator-prizes">
								{current.prizes.map((name, index) => {
									const extraction = current.extractions.find((item) => item.position === index + 1);
									return (
										<li key={`${index}-${name}`}>
											<span className="raffle-operator-position">{String(index + 1).padStart(2, "0")}</span>
											<div>
												<strong>{name}</strong>
												<p>
													{extraction?.revealedAt
														? `Número ${extraction.number} · ${extraction.winnerName ?? "Vencedor revelado"}`
														: extraction
															? `Número ${extraction.number} · Aguardando revelação`
															: (last?.revealedAt ? last.position + 1 : 1) === index + 1
																? "Próximo prêmio"
																: "Aguardando sorteio"}
												</p>
											</div>
											<span className="badge">
												{extraction?.revealedAt ? "Revelado" : extraction ? "Sorteado" : "Pendente"}
											</span>
										</li>
									);
								})}
							</ol>
							<Link to={`/sorteios/${publicCode}/auditoria`}>Consultar auditoria e comprovante do sorteio</Link>
						</section>
					</>
				)}
			</main>
		</AppShell>
	);
}
