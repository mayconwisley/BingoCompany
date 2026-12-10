import { useState } from "react";
import type { RaffleAction, RaffleView } from "../model/types";

type Props = { raffle: RaffleView; pending: boolean; onAction: (action: RaffleAction, reason?: string) => void };
export function RaffleControls({ raffle, pending, onAction }: Props) {
	const [reason, setReason] = useState("");
	const [confirmStart, setConfirmStart] = useState(false);
	const last = raffle.extractions.at(-1);
	const ended = raffle.status === "Finished" || raffle.status === "Cancelled";
	return (
		<section className="panel raffle-control-panel" aria-label="Operação do sorteio">
			<header>
				<p className="eyebrow">Painel do operador</p>
				<h2>{ended ? "Sorteio encerrado" : "Próxima ação"}</h2>
			</header>
			<div className="raffle-operation-facts">
				<span>{raffle.numbersPerParticipant} número(s) por participante</span>
				<span>{raffle.allowRepeatWinners ? "Múltiplas vitórias permitidas" : "Uma vitória por participante"}</span>
			</div>
			{ended && <p>Os resultados e o histórico estão disponíveis na auditoria pública.</p>}
			{raffle.status === "RegistrationOpen" && (
				<p className="action-hint" role="status">
					{raffle.allowRepeatWinners
						? `${raffle.assignedCount} números emitidos para ${raffle.prizes.length} prêmios.`
						: `${raffle.participantCount} participantes para ${raffle.prizes.length} prêmios. É necessário um participante diferente para cada prêmio.`}
				</p>
			)}
			{confirmStart && raffle.status === "RegistrationOpen" && (
				<div className="raffle-start-confirmation" role="group" aria-label="Confirmação de início">
					<strong>Encerrar a distribuição e iniciar?</strong>
					<p>Novas inscrições e registros de números impressos serão bloqueados. Os prêmios e as regras serão congelados.</p>
					<button className="primary" disabled={pending} onClick={() => onAction("begin")}>
						Confirmar início do evento
					</button>
					<button disabled={pending} onClick={() => setConfirmStart(false)}>
						Continuar distribuindo números
					</button>
				</div>
			)}

			{raffle.status === "Closed" && <p>A distribuição foi encerrada. Inicie quando o telão e os participantes estiverem prontos.</p>}
			{raffle.status === "Drawing" && (
				<p>
					{last && !last.revealedAt
						? "O número já foi registrado. Revele o nome do vencedor para continuar."
						: "Sorteie o próximo prêmio quando todos estiverem prontos."}
				</p>
			)}
			{raffle.status === "RegistrationOpen" && !confirmStart && (
				<>
					<p>
						Ao encerrar a distribuição, os participantes, prêmios e a sequência serão congelados. Essa ação não pode ser
						desfeita.
					</p>
					<button
						className="primary big"
						disabled={
							pending || (raffle.allowRepeatWinners ? raffle.assignedCount : raffle.participantCount) < raffle.prizes.length
						}
						onClick={() => setConfirmStart(true)}
					>
						Iniciar evento
					</button>
				</>
			)}
			{raffle.status === "Closed" && (
				<button className="primary big" disabled={pending} onClick={() => onAction("start")}>
					Iniciar sorteio
				</button>
			)}
			{raffle.status === "Drawing" &&
				(last && !last.revealedAt ? (
					<button className="primary big" disabled={pending} onClick={() => onAction("reveal")}>
						Revelar vencedor
					</button>
				) : (
					<button className="primary big" disabled={pending} onClick={() => onAction("draw")}>
						Sortear próximo número
					</button>
				))}
			{!ended && (
				<details className="raffle-cancel-zone">
					<summary>Cancelar sorteio</summary>
					<label>
						Motivo público do cancelamento
						<textarea
							rows={4}
							placeholder="Descreva o motivo que será registrado na auditoria pública"
							maxLength={500}
							value={reason}
							onChange={(e) => setReason(e.target.value)}
						/>
					</label>
					<button className="danger" disabled={pending || !reason.trim()} onClick={() => onAction("cancel", reason)}>
						Confirmar cancelamento
					</button>
				</details>
			)}
		</section>
	);
}
