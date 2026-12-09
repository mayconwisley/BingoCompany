import type { RaffleView } from "../model/types";
import { raffleStatusLabel } from "../model/types";
import "./raffle.css";

type Props = { raffle: RaffleView };
export function RaffleBoard({ raffle }: Props) {
	const last = raffle.extractions.at(-1);
	return (
		<section className="panel raffle-board" aria-label="Resultado do sorteio">
			<span className="badge">{raffleStatusLabel[raffle.status]}</span>
			<h1>{raffle.name}</h1>
			<p>
				{raffle.assignedCount} números distribuídos · Intervalo de {raffle.minimum} a {raffle.maximum}
			</p>
			<div aria-live="polite" aria-atomic="true">
				{last ? (
					<div key={last.id}>
						<p>
							Prêmio {last.position}: {last.prize}
						</p>
						<strong className="raffle-number">{last.number}</strong>
						<h2>{last.winnerName ?? "Aguardando revelação do vencedor"}</h2>
					</div>
				) : (
					<p>Aguardando a primeira extração.</p>
				)}
			</div>
			<ol aria-label="Prêmios do sorteio">
				{raffle.prizes.map((prize, index) => (
					<li key={`${index}-${prize}`}>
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
