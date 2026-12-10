import { useEffect, useRef, useState } from "react";
import type { RafflePrizeDraft } from "../model/types";
import "./raffleManagement.css";

type Props = {
	prizes: RafflePrizeDraft[];
	onChange: (prizes: RafflePrizeDraft[]) => void;
	disabled?: boolean;
	onBusyChange?: (busy: boolean) => void;
};
const MaximumPhotoBytes = 2 * 1024 * 1024;
export function RafflePrizeEditor({ prizes, onChange, disabled = false, onBusyChange }: Props) {
	const [error, setError] = useState("");
	const latest = useRef({ prizes, onChange, onBusyChange });
	const readers = useRef(new Set<FileReader>());
	useEffect(() => {
		latest.current = { prizes, onChange, onBusyChange };
	}, [prizes, onChange, onBusyChange]);
	useEffect(() => {
		const pendingReaders = readers.current;
		return () => {
			for (const reader of pendingReaders) reader.abort();
		};
	}, []);
	const update = (key: string, patch: Partial<RafflePrizeDraft>) =>
		onChange(prizes.map((prize) => (prize.key === key ? { ...prize, ...patch } : prize)));
	const move = (index: number, offset: number) => {
		const next = [...prizes];
		[next[index], next[index + offset]] = [next[index + offset], next[index]];
		onChange(next);
	};
	const readPhoto = (key: string, file?: File) => {
		if (!file) return;
		if (!["image/png", "image/jpeg", "image/webp"].includes(file.type) || file.size > MaximumPhotoBytes) {
			setError("Escolha uma foto JPEG, PNG ou WebP de até 2 MB.");
			return;
		}
		setError("");
		const reader = new FileReader();
		readers.current.add(reader);
		latest.current.onBusyChange?.(true);
		reader.addEventListener("loadend", () => {
			readers.current.delete(reader);
			latest.current.onBusyChange?.(readers.current.size > 0);
		});
		reader.onload = () => {
			if (typeof reader.result === "string") {
				const imageDataUrl = reader.result;
				latest.current.onChange(latest.current.prizes.map((prize) => (prize.key === key ? { ...prize, imageDataUrl } : prize)));
			}
		};
		reader.onerror = () => setError("Não foi possível ler a foto. Selecione o arquivo novamente.");
		reader.readAsDataURL(file);
	};
	return (
		<fieldset className="raffle-prize-editor" disabled={disabled}>
			<legend>Prêmios e ordem de sorteio</legend>
			<p>Os prêmios serão sorteados nesta ordem. Cada foto pode ter até 2 MB; o total é limitado a 8 MB.</p>
			{prizes.map((prize, index) => (
				<section className="raffle-prize-card" key={prize.key} aria-label={`Configuração do prêmio ${index + 1}`}>
					<header className="raffle-prize-card-header">
						<div className="raffle-prize-card-title">
							<span>{String(index + 1).padStart(2, "0")}</span>
							<strong>Prêmio {index + 1}</strong>
						</div>
						<div className="raffle-prize-card-tools">
							<button
								type="button"
								aria-label={`Mover prêmio ${index + 1} para cima`}
								disabled={disabled || index === 0}
								onClick={() => move(index, -1)}
								title="Subir prêmio"
							>
								↑
							</button>
							<button
								type="button"
								aria-label={`Mover prêmio ${index + 1} para baixo`}
								disabled={disabled || index === prizes.length - 1}
								onClick={() => move(index, 1)}
								title="Descer prêmio"
							>
								↓
							</button>
							<button
								type="button"
								aria-label={`Remover prêmio ${index + 1}`}
								disabled={disabled || prizes.length === 1}
								onClick={() => onChange(prizes.filter((item) => item.key !== prize.key))}
							>
								Remover
							</button>
						</div>
					</header>
					<div className="raffle-prize-card-body">
						<div className="raffle-prize-card-photo">
							{prize.imageDataUrl ? (
								<img src={prize.imageDataUrl} alt={`Foto de ${prize.name || `prêmio ${index + 1}`}`} />
							) : (
								<div className="raffle-prize-photo-empty" aria-hidden="true">
									<span>▧</span>
									<small>Sem foto</small>
								</div>
							)}
						</div>
						<div className="raffle-prize-card-fields">
							<label className="raffle-prize-name">
								Nome do prêmio
								<input
									aria-label={`Prêmio ${index + 1}`}
									required
									maxLength={150}
									value={prize.name}
									placeholder="Ex.: Smart TV 55 polegadas"
									onChange={(e) => update(prize.key, { name: e.target.value })}
								/>
							</label>
							<div className="raffle-prize-photo-actions">
								<label className="raffle-prize-upload">
									<span>{prize.imageDataUrl ? "Trocar foto" : "Adicionar foto"}</span>
									<input
										type="file"
										aria-label={`Foto do prêmio ${index + 1}`}
										accept="image/png,image/jpeg,image/webp"
										onChange={(e) => readPhoto(prize.key, e.target.files?.[0])}
									/>
								</label>
								{prize.imageDataUrl && (
									<button
										type="button"
										className="raffle-photo-remove"
										onClick={() => update(prize.key, { imageDataUrl: null })}
										aria-label={`Remover foto do prêmio ${index + 1}`}
									>
										Remover foto
									</button>
								)}
								<small>JPG, PNG ou WebP · até 2 MB</small>
							</div>
						</div>
					</div>
				</section>
			))}
			{error && <p role="alert">{error}</p>}
			<button
				type="button"
				disabled={disabled || prizes.length >= 100}
				onClick={() => onChange([...prizes, { key: crypto.randomUUID(), name: "", imageDataUrl: null }])}
			>
				Adicionar prêmio
			</button>
		</fieldset>
	);
}
