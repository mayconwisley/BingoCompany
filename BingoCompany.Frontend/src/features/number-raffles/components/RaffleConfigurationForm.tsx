import { useState } from "react";
import type { FormEvent } from "react";
import type { RaffleView, RafflePrizeDraft, RaffleConfiguration } from "../model/types";
import { RaffleSettingsFields } from "./RaffleSettingsFields";

type Props = { raffle: RaffleView; pending: boolean; onSave: (request: RaffleConfiguration) => Promise<boolean> };
export function RaffleConfigurationForm({ raffle, pending, onSave }: Props) {
	const [name, setName] = useState(raffle.name);
	const [quantity, setQuantity] = useState(raffle.numbersPerParticipant);
	const [repeat, setRepeat] = useState(raffle.allowRepeatWinners);
	const [prizes, setPrizes] = useState<RafflePrizeDraft[]>(() =>
		raffle.prizeDetails.map((prize) => ({ key: crypto.randomUUID(), name: prize.name, imageDataUrl: prize.imageDataUrl }))
	);
	const [revision, setRevision] = useState(raffle.revision);
	const [error, setError] = useState("");
	const [photoLoading, setPhotoLoading] = useState(false);
	const submit = async (event: FormEvent<HTMLFormElement>) => {
		event.preventDefault();
		if (pending || photoLoading) return;
		setError("");
		if (
			!name.trim() ||
			prizes.some((prize) => !prize.name.trim()) ||
			prizes.reduce((sum, prize) => sum + (prize.imageDataUrl?.length ?? 0), 0) > 11200000
		) {
			setError("Informe nomes para todos os prêmios e limite as fotos a 8 MB no total.");
			return;
		}
		const saved = await onSave({
			name: name.trim(),
			numbersPerParticipant: quantity,
			allowRepeatWinners: repeat,
			expectedRevision: revision,
			prizes: prizes.map((prize, index) => ({ position: index + 1, name: prize.name.trim(), imageDataUrl: prize.imageDataUrl }))
		});
		if (saved) setRevision(revision + 1);
	};
	return (
		<section className="panel raffle-configuration-panel">
			<header className="raffle-panel-heading">
				<div>
					<p className="eyebrow">Preparação do evento</p>
					<h2>Configurar prêmios e distribuição</h2>
				</div>
				<span className="setup-step" aria-hidden="true">
					01
				</span>
			</header>
			<form onSubmit={submit}>
				<p>Altere as fotos, a ordem de sorteio e a distribuição antes de encerrar as inscrições.</p>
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
					disabled={pending || raffle.status !== "RegistrationOpen"}
				/>
				{error && <p role="alert">{error}</p>}
				<div className="raffle-configuration-actions">
					<button
						type="button"
						disabled={pending}
						onClick={() => {
							setName(raffle.name);
							setQuantity(raffle.numbersPerParticipant);
							setRepeat(raffle.allowRepeatWinners);
							setPrizes(
								raffle.prizeDetails.map((prize) => ({
									key: crypto.randomUUID(),
									name: prize.name,
									imageDataUrl: prize.imageDataUrl
								}))
							);
							setRevision(raffle.revision);
							setError("");
						}}
					>
						Carregar configuração atual
					</button>
					<button type="submit" className="primary" disabled={pending || photoLoading || raffle.status !== "RegistrationOpen"}>
						Salvar configuração
					</button>
				</div>
				{raffle.status !== "RegistrationOpen" && <p>A configuração foi congelada ao encerrar a distribuição.</p>}
			</form>
		</section>
	);
}
