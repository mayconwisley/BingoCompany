import type { RaffleView } from "../model/types";
import { raffleStatusLabel } from "../model/types";
import "./raffle.css";
import "./raffleManagement.css";

type Props = { raffle: RaffleView };
export function RaffleBoard({ raffle }: Props) {
	const last = raffle.extractions.at(-1);
	const currentPrize = last ? raffle.prizeDetails.find((prize) => prize.position === last.position) : raffle.prizeDetails[0];
	return (
		<section className="panel raffle-board" aria-label="Resultado do sorteio">
			<span className="badge">{raffleStatusLabel[raffle.status]}</span>
			<h1>{raffle.name}</h1>
			<p>
				{raffle.assignedCount} números distribuídos para {raffle.participantCount} participantes · Intervalo de {raffle.minimum} a{" "}
				{raffle.maximum}
			</p>
			<div aria-live="polite" aria-atomic="true">
				{last ? (
					<div key={last.id}>
						<p>
							Prêmio {last.position}: {last.prize}
						</p>
						{(last.prizeImageDataUrl ?? currentPrize?.imageDataUrl) && (
							<img
								className="raffle-prize-photo"
								src={last.prizeImageDataUrl ?? currentPrize?.imageDataUrl ?? undefined}
								alt={`Prêmio ${last.position}: ${last.prize}`}
							/>
						)}
						<strong className="raffle-number">{last.number}</strong>
						<h2>{last.winnerName ?? "Aguardando revelação do vencedor"}</h2>
					</div>
				) : (
					<div>
						<p>Aguardando a primeira extração.</p>
						{currentPrize?.imageDataUrl && (
							<img
								className="raffle-prize-photo"
								src={currentPrize.imageDataUrl}
								alt={`Próximo prêmio: ${currentPrize.name}`}
							/>
						)}
					</div>
				)}
			</div>
			<ol aria-label="Prêmios do sorteio">
				{raffle.prizes.map((prize, index) => (
					<li key={`${index}-${prize}`}>
						{raffle.prizeDetails.find((item) => item.position === index + 1)?.imageDataUrl && (
							<img
								className="raffle-prize-thumbnail"
								src={raffle.prizeDetails.find((item) => item.position === index + 1)?.imageDataUrl ?? undefined}
								alt={`Foto do prêmio ${index + 1}: ${prize}`}
							/>
						)}
						{prize}
						{raffle.extractions.find((e) => e.position === index + 1)?.revealedAt ? " — revelado" : ""}
					</li>
				))}
			</ol>
			{raffle.sequenceHash && (
				<p className="raffle-hash">
					Compromisso SHA-256: <code>{raffle.sequenceHash}</code>
				</p>
			)}
		</section>
	);
}
