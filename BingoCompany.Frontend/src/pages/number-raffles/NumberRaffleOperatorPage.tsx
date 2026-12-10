import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { raffleApi, useRaffle, raffleStatusLabel, RaffleQrCode, RaffleConfigurationForm } from "../../features/number-raffles";
import type { RaffleConfiguration } from "../../features/number-raffles";
import { useAsyncAction } from "../../shared/hooks/useAsyncAction";
import { AppShell } from "../../shared/ui/AppShell";
import { PageState } from "../../shared/ui/PageState";
import { RaffleParticipantsPanel } from "./RaffleParticipantsPanel";
import { FeedbackMessage } from "../../shared/ui/FeedbackMessage";
import "./raffleWorkspace.css";

const sections = [
	{ id: "operation", label: "Operação", detail: "Sorteio ao vivo" },
	{ id: "configuration", label: "Prêmios e regras", detail: "Prepare o evento" },
	{ id: "participants", label: "Participantes", detail: "Emita e imprima" },
	{ id: "sharing", label: "Compartilhar", detail: "Link e QR Code" }
] as const;

export function NumberRaffleOperatorPage() {
	const { publicCode = "" } = useParams();
	const raffle = useRaffle(publicCode);
	const [section, setSection] = useState<(typeof sections)[number]["id"]>("operation");
	const action = useAsyncAction();
	const configure = async (request: RaffleConfiguration) => {
		const result = await action.execute(() => raffleApi.configure(publicCode, request), "Configuração salva.");
		await raffle.reload();
		return !!result;
	};
	return (
		<AppShell>
			<main className="event-setup raffle-workspace">
				<PageState loading={raffle.loading} error={raffle.error} onRetry={raffle.reload} />
				{raffle.data && (
					<>
						<header className="event-setup-header">
							<div className="event-setup-header-top">
								<Link className="event-back-link" to="/admin/sorteios">
									<span aria-hidden="true">←</span> Voltar aos sorteios
								</Link>
								<span className="badge event-status-badge">{raffleStatusLabel[raffle.data.status]}</span>
							</div>
							<div className="event-setup-title">
								<div>
									<p className="eyebrow">Sorteio de números · Painel do organizador</p>
									<h1>{raffle.data.name}</h1>
									<p>Prepare os prêmios, distribua os números e conduza cada revelação.</p>
								</div>
								<div className="event-setup-summary" aria-label="Resumo do sorteio">
									<div>
										<strong>{raffle.data.participantCount}</strong>
										<span>Participantes</span>
									</div>
									<div>
										<strong>{raffle.data.assignedCount}</strong>
										<span>Números emitidos</span>
									</div>
									<div>
										<strong>
											{raffle.data.extractions.filter((item) => item.revealedAt).length}/{raffle.data.prizes.length}
										</strong>
										<span>Prêmios revelados</span>
									</div>
								</div>
							</div>
							<div className="actions raffle-header-actions">
								<Link className="button primary" to={`/admin/sorteios/${publicCode}/operador`}>
									Abrir área do operador
								</Link>
								<Link
									className="button primary"
									to={`/sorteios/${publicCode}/telao`}
									target="_blank"
									rel="noopener noreferrer"
								>
									Abrir telão
								</Link>
								<Link className="button" to={`/sorteios/${publicCode}/auditoria`}>
									Auditoria pública
								</Link>
							</div>
						</header>
						<nav className="raffle-section-nav" aria-label="Seções do sorteio">
							{sections.map((item) => (
								<button
									key={item.id}
									type="button"
									aria-label={item.label}
									aria-describedby={`raffle-nav-${item.id}`}
									aria-pressed={section === item.id}
									aria-controls={`raffle-${item.id}`}
									onClick={() => setSection(item.id)}
								>
									<strong>{item.label}</strong>
									<span id={`raffle-nav-${item.id}`}>{item.detail}</span>
								</button>
							))}
						</nav>
						<FeedbackMessage error={action.error} success={action.success} />
						<div id="raffle-operation" hidden={section !== "operation"}>
							<section className="panel raffle-launch-panel">
								<p className="eyebrow">Condução do evento</p>
								<h2>Área do operador</h2>
								<p>
									O início, as extrações e a revelação dos vencedores ficam em uma tela própria, separada da preparação.
								</p>
								<ol>
									<li>Configure os prêmios e a ordem de sorteio.</li>
									<li>Distribua os números digitais e ative os comprovantes impressos.</li>
									<li>
										Abra a área do operador e use <strong>Iniciar evento</strong>.
									</li>
								</ol>
								<Link className="button primary" to={`/admin/sorteios/${publicCode}/operador`}>
									Ir para a operação do sorteio
								</Link>
							</section>
						</div>
						<div id="raffle-configuration" hidden={section !== "configuration"}>
							<RaffleConfigurationForm raffle={raffle.data} pending={action.isPending} onSave={configure} />
						</div>
						<div id="raffle-participants" hidden={section !== "participants"}>
							<RaffleParticipantsPanel
								code={publicCode}
								maximum={raffle.data.numbersPerParticipant}
								capacity={raffle.data.maximum - raffle.data.minimum + 1}
								registrationOpen={raffle.data.status === "RegistrationOpen"}
								onChanged={raffle.reload}
							/>
						</div>
						<section
							id="raffle-sharing"
							className="panel raffle-sharing"
							hidden={section !== "sharing"}
							aria-labelledby="raffle-sharing-title"
						>
							<div>
								<p className="eyebrow">Acesso dos participantes</p>
								<h2 id="raffle-sharing-title">Compartilhe o sorteio</h2>
								<p>Exiba o QR Code na empresa ou envie o link para os participantes.</p>
								<ul className="raffle-sharing-steps">
									<li>A pessoa acessa o link e entra na conta.</li>
									<li>Recebe o lote de {raffle.data.numbersPerParticipant} número(s) definido para este evento.</li>
									<li>Pode consultar o mesmo lote em “Meus números”.</li>
								</ul>
								<p className="action-hint">Quem está sem celular pode receber números na área Participantes.</p>
							</div>
							<RaffleQrCode publicCode={publicCode} />
						</section>
					</>
				)}
			</main>
		</AppShell>
	);
}
