import { useRef } from "react";
import { Link, useParams } from "react-router-dom";
import { raffleApi, useRaffle, RaffleBoard, RaffleControls, RaffleQrCode, RaffleConfigurationForm } from "../../features/number-raffles";
import type { RaffleAction, RaffleConfiguration } from "../../features/number-raffles";
import { useAsyncAction } from "../../shared/hooks/useAsyncAction";
import { AppShell } from "../../shared/ui/AppShell";
import { PageState } from "../../shared/ui/PageState";
import { RaffleParticipantsPanel } from "./RaffleParticipantsPanel";
import { FeedbackMessage } from "../../shared/ui/FeedbackMessage";

export function NumberRaffleOperatorPage() {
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
			await action.execute(() =>
				raffleApi.execute(publicCode, kind, {
					requestId: drawRequest.current?.id,
					expectedPosition: position,
					extractionId: raffle.data?.extractions.at(-1)?.id,
					reason
				})
			);
			await raffle.reload();
		} finally {
			inFlight.current = false;
		}
	};
	const configure = async (request: RaffleConfiguration) => {
		const result = await action.execute(() => raffleApi.configure(publicCode, request), "Configuração salva.");
		await raffle.reload();
		return !!result;
	};
	return (
		<AppShell>
			<main className="admin-page raffle-layout">
				<Link to="/admin/sorteios">Voltar aos sorteios</Link>
				<PageState loading={raffle.loading} error={raffle.error} onRetry={raffle.reload} />
				<FeedbackMessage error={action.error} success={action.success} />
				{raffle.data && (
					<>
						<RaffleBoard raffle={raffle.data} />
						<RaffleConfigurationForm raffle={raffle.data} pending={action.isPending} onSave={configure} />
						<RaffleParticipantsPanel
							code={publicCode}
							maximum={raffle.data.numbersPerParticipant}
							registrationOpen={raffle.data.status === "RegistrationOpen"}
							onChanged={raffle.reload}
						/>
						<RaffleControls
							raffle={raffle.data}
							pending={action.isPending}
							onAction={(kind, reason) => {
								void execute(kind, reason);
							}}
						/>
						<section className="panel">
							<h2>Compartilhar</h2>
							<RaffleQrCode publicCode={publicCode} />
							<div className="actions">
								<Link to={`/sorteios/${publicCode}/telao`} target="_blank" rel="noopener noreferrer">
									Abrir telão
								</Link>
								<Link to={`/sorteios/${publicCode}/auditoria`}>Auditoria pública</Link>
							</div>
						</section>
					</>
				)}
			</main>
		</AppShell>
	);
}
