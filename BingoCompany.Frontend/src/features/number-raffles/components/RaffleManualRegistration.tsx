import { useRef, useState } from "react";
import type { FormEvent } from "react";
import type { PrintedNumberRequest } from "../model/types";

type Props = {
	maximum: number;
	disabled: boolean;
	participants: { id: string; name: string }[];
	onIssue: (request: PrintedNumberRequest) => Promise<boolean>;
};
export function RaffleManualRegistration({ maximum, disabled, participants, onIssue }: Props) {
	const [participantId, setParticipantId] = useState("");
	const [name, setName] = useState("");
	const [quantity, setQuantity] = useState(maximum);
	const request = useRef<{ fingerprint: string; id: string } | undefined>(undefined);
	const selected = participants.find((participant) => participant.id === participantId);
	const submit = async (event: FormEvent<HTMLFormElement>) => {
		event.preventDefault();
		if (disabled) return;
		const payload = { participantName: selected?.name ?? name.trim(), quantity, participantId: participantId || undefined };
		const fingerprint = JSON.stringify(payload);
		if (request.current?.fingerprint !== fingerprint) request.current = { fingerprint, id: crypto.randomUUID() };
		if (await onIssue({ ...payload, requestId: request.current.id })) {
			setName("");
			setParticipantId("");
			request.current = undefined;
		}
	};
	return (
		<form onSubmit={submit}>
			<fieldset disabled={disabled}>
				<legend>Emitir números presenciais</legend>
				<p>Cadastre quem está sem celular. Para adicionar números a alguém já cadastrado, selecione essa participação.</p>
				<label>
					Participante presencial
					<select aria-label="Participante presencial" value={participantId} onChange={(e) => setParticipantId(e.target.value)}>
						<option value="">Cadastrar novo participante</option>
						{participants.map((participant) => (
							<option key={participant.id} value={participant.id}>
								{participant.name}
							</option>
						))}
					</select>
				</label>
				<label>
					Nome do participante
					<input
						aria-label="Nome do participante"
						required
						maxLength={160}
						disabled={disabled || !!selected}
						value={selected?.name ?? name}
						onChange={(e) => setName(e.target.value)}
					/>
				</label>
				<label>
					Quantidade de números
					<input
						aria-label="Quantidade de números"
						type="number"
						min={1}
						max={maximum}
						required
						value={quantity}
						onChange={(e) => setQuantity(Number(e.target.value))}
					/>
				</label>
				<button className="primary" type="submit" disabled={disabled || !(selected?.name ?? name).trim()}>
					Emitir números
				</button>
			</fieldset>
		</form>
	);
}
