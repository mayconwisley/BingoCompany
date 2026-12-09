import { useState } from "react";
import type { RaffleAction, RaffleView } from "../model/types";

type Props = { raffle: RaffleView; pending: boolean; onAction: (action: RaffleAction, reason?: string) => void };
export function RaffleControls({ raffle, pending, onAction }: Props) {
	const [reason, setReason] = useState("");
	const last = raffle.extractions.at(-1);
	const ended = raffle.status === "Finished" || raffle.status === "Cancelled";
	return (
		<section className="panel" aria-label="Operação do sorteio">
			<h2>Operação</h2>
			{raffle.status === "RegistrationOpen" && (
				<>
					<p>
						Ao encerrar a distribuição, os participantes, prêmios e a sequência serão congelados. Essa ação não pode ser
						desfeita.
					</p>
					<button
						disabled={
							pending || (raffle.allowRepeatWinners ? raffle.assignedCount : raffle.participantCount) < raffle.prizes.length
						}
						onClick={() => onAction("close")}
					>
						Encerrar distribuição
					</button>
				</>
			)}
			{raffle.status === "Closed" && (
				<button disabled={pending} onClick={() => onAction("start")}>
					Iniciar sorteio
				</button>
			)}
			{raffle.status === "Drawing" &&
				(last && !last.revealedAt ? (
					<button className="primary" disabled={pending} onClick={() => onAction("reveal")}>
						Revelar vencedor
					</button>
				) : (
					<button className="primary" disabled={pending} onClick={() => onAction("draw")}>
						Sortear próximo número
					</button>
				))}
			{!ended && (
				<details>
					<summary>Cancelar sorteio</summary>
					<label>
						Motivo público do cancelamento
						<textarea maxLength={500} value={reason} onChange={(e) => setReason(e.target.value)} />
					</label>
					<button disabled={pending || !reason.trim()} onClick={() => onAction("cancel", reason)}>
						Confirmar cancelamento
					</button>
				</details>
			)}
		</section>
	);
}
