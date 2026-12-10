import type { RaffleView } from "../model/types";
import "./raffle.css";

type Props = { raffle: RaffleView };
export function RaffleDrawPanel({ raffle }: Props) {
	const last = raffle.extractions.at(-1);
	const prize = raffle.prizeDetails.find((item) => item.position === (last?.position ?? 1));
	const photo = last?.prizeImageDataUrl ?? prize?.imageDataUrl;
	return (
		<section className="panel raffle-draw-panel" aria-label="Acompanhamento do sorteio">
			<header className="raffle-panel-heading">
				<div>
					<p className="eyebrow">{last ? `Extração ${last.position} de ${raffle.prizes.length}` : "Acompanhamento ao vivo"}</p>
					<h2>{last ? "Último número" : "Aguardando o sorteio"}</h2>
				</div>
				<span className="setup-step" aria-hidden="true">
					Nº
				</span>
			</header>
			<div className="raffle-draw-result" aria-live="polite" aria-atomic="true">
				<strong className={last ? "raffle-number" : "raffle-number is-waiting"} key={last?.id ?? "waiting"}>
					{last?.number ?? "—"}
				</strong>
				<p className="raffle-winner">
					{last ? (last.winnerName ?? "Aguardando revelação do vencedor") : "O primeiro número aparecerá aqui"}
				</p>
			</div>
			<div className="raffle-current-prize">
				{photo && <img src={photo} alt={`Prêmio: ${last?.prize ?? prize?.name}`} />}
				<div>
					<span>{last ? "Prêmio desta extração" : "Primeiro prêmio"}</span>
					<strong>{last?.prize ?? prize?.name}</strong>
				</div>
			</div>
			<details className="raffle-prize-queue">
				<summary>Ordem dos prêmios · {raffle.prizes.length}</summary>
				<ol>
					{raffle.prizes.map((name, index) => (
						<li key={`${index}-${name}`}>
							<span>{name}</span>
							<small>
								{raffle.extractions.find((item) => item.position === index + 1)?.revealedAt ? "Revelado" : "A sortear"}
							</small>
						</li>
					))}
				</ol>
			</details>
		</section>
	);
}
