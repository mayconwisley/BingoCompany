import { useState } from "react";
import type { FormEvent } from "react";
import { QrCodeScanner } from "../../../shared/ui/QrCodeScanner";
import type { RegisterPrintedNumber } from "../model/types";
type Props = {
	disabled: boolean;
	participants: { id: string; name: string }[];
	onRegister: (request: RegisterPrintedNumber) => Promise<boolean>;
};
export function RafflePrintedRegistration({ disabled, participants, onRegister }: Props) {
	const [reference, setReference] = useState("");
	const [name, setName] = useState("");
	const [participantId, setParticipantId] = useState("");
	const selected = participants.find((item) => item.id === participantId);
	const submit = async (event: FormEvent<HTMLFormElement>) => {
		event.preventDefault();
		if (disabled) return;
		if (
			await onRegister({
				reference: reference.trim(),
				participantName: selected?.name ?? name.trim(),
				participantId: participantId || undefined
			})
		) {
			setReference("");
			setName("");
			setParticipantId("");
		}
	};
	return (
		<form onSubmit={submit}>
			<fieldset disabled={disabled}>
				<legend>Registrar e ativar número</legend>
				<p>Leia o QR Code do comprovante impresso e associe o número a quem o recebeu.</p>
				<QrCodeScanner
					label="Ler QR Code do número"
					disabled={disabled}
					accepts={(value) => /^RAFFLE:[0-9a-f]{32}:[0-9a-f]{32}:[0-9]+$/i.test(value)}
					invalidMessage="Este QR Code não pertence a um número impresso do sorteio."
					onRead={setReference}
				/>
				<label>
					Código do número impresso
					<input
						aria-label="Código do número impresso"
						required
						maxLength={200}
						value={reference}
						onChange={(event) => setReference(event.target.value)}
						placeholder="Leia o QR Code ou digite o código"
					/>
				</label>
				<label>
					Participante presencial
					<select
						aria-label="Participante presencial"
						value={participantId}
						onChange={(event) => setParticipantId(event.target.value)}
					>
						<option value="">Cadastrar novo participante</option>
						{participants.map((item) => (
							<option key={item.id} value={item.id}>
								{item.name}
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
						onChange={(event) => setName(event.target.value)}
					/>
				</label>
				<button className="primary" disabled={disabled || !reference.trim() || !(selected?.name ?? name).trim()}>
					Registrar e ativar número
				</button>
			</fieldset>
		</form>
	);
}
