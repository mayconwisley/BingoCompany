import { useId, useState } from "react";
import type { FormEvent } from "react";
import type { RaffleDraft, RafflePrizeDraft } from "../model/types";
import { RaffleSettingsFields } from "./RaffleSettingsFields";
import "./CreateRaffleForm.css";

type Props = { pending: boolean; onCreate: (draft: RaffleDraft) => Promise<void> };
export function CreateRaffleForm({ pending, onCreate }: Props) {
	const id = useId();
	const [name, setName] = useState("");
	const [minimum, setMinimum] = useState("1");
	const [maximum, setMaximum] = useState("1000");
	const [quantity, setQuantity] = useState(1);
	const [repeat, setRepeat] = useState(false);
	const [prizes, setPrizes] = useState<RafflePrizeDraft[]>(() => [{ key: crypto.randomUUID(), name: "", imageDataUrl: null }]);
	const [error, setError] = useState("");
	const [photoLoading, setPhotoLoading] = useState(false);
	const submit = async (event: FormEvent<HTMLFormElement>) => {
		event.preventDefault();
		if (pending || photoLoading) return;
		const start = Number(minimum);
		const end = Number(maximum);
		if (
			!name.trim() ||
			!Number.isSafeInteger(start) ||
			!Number.isSafeInteger(end) ||
			start < 1 ||
			end < start ||
			end - start >= 10000 ||
			end > 2147483647 ||
			!Number.isSafeInteger(quantity) ||
			quantity < 1 ||
			quantity > 100 ||
			quantity > end - start + 1 ||
			prizes.length > end - start + 1 ||
			prizes.some((prize) => !prize.name.trim() || prize.name.trim().length > 150) ||
			prizes.reduce((total, prize) => total + (prize.imageDataUrl?.length ?? 0), 0) > 11200000
		) {
			setError("Revise o intervalo de até 10000 números, o lote de 1 a 100 números por participante e os prêmios.");
			return;
		}
		setError("");
		await onCreate({
			name: name.trim(),
			minimum: start,
			maximum: end,
			prizes: prizes.map((prize) => prize.name.trim()),
			prizeDetails: prizes.map((prize, index) => ({
				position: index + 1,
				name: prize.name.trim(),
				imageDataUrl: prize.imageDataUrl
			})),
			numbersPerParticipant: quantity,
			allowRepeatWinners: repeat
		});
	};
	return (
		<section className="panel event-creation" aria-labelledby={`${id}-title`}>
			<div className="event-creation-heading">
				<span className="event-creation-kicker">Novo evento</span>
				<h2 id={`${id}-title`}>Configure o próximo sorteio</h2>
				<p>Defina o intervalo, o lote por participante e a ordem dos prêmios com suas fotos.</p>
			</div>
			<form className="event-creation-form" onSubmit={submit}>
				<div className="event-creation-fields raffle-creation-fields">
					<label>
						Número inicial
						<input
							aria-label="Número inicial"
							type="number"
							required
							min={1}
							max={2147483647}
							value={minimum}
							onChange={(e) => setMinimum(e.target.value)}
						/>
					</label>
					<label>
						Número final
						<input
							aria-label="Número final"
							type="number"
							required
							min={1}
							max={2147483647}
							value={maximum}
							onChange={(e) => setMaximum(e.target.value)}
						/>
					</label>
				</div>
				<RaffleSettingsFields
					name={name}
					onName={setName}
					quantity={quantity}
					onQuantity={setQuantity}
					repeat={repeat}
					onRepeat={setRepeat}
					prizes={prizes}
					onPrizes={setPrizes}
					onPhotoLoading={setPhotoLoading}
					disabled={pending}
				/>
				{error && <p role="alert">{error}</p>}
				<div className="event-creation-footer">
					<p>As configurações podem ser revisadas até encerrar a distribuição.</p>
					<button className="primary" type="submit" disabled={pending || photoLoading}>
						{pending ? "Criando..." : "Criar sorteio"}
					</button>
				</div>
			</form>
		</section>
	);
}
