import type { RafflePrizeDraft } from "../model/types";
import { RafflePrizeEditor } from "./RafflePrizeEditor";

type Props = {
	name: string;
	quantity: number;
	repeat: boolean;
	prizes: RafflePrizeDraft[];
	disabled?: boolean;
	onPhotoLoading?: (busy: boolean) => void;
	onName: (name: string) => void;
	onQuantity: (quantity: number) => void;
	onRepeat: (repeat: boolean) => void;
	onPrizes: (prizes: RafflePrizeDraft[]) => void;
};
export function RaffleSettingsFields({
	name,
	quantity,
	repeat,
	prizes,
	disabled = false,
	onName,
	onQuantity,
	onRepeat,
	onPrizes,
	onPhotoLoading
}: Props) {
	return (
		<fieldset disabled={disabled} className="raffle-settings-fields">
			<div className="event-creation-fields raffle-creation-fields">
				<label className="raffle-full-width">
					Nome do sorteio
					<input aria-label="Nome do sorteio" required maxLength={150} value={name} onChange={(e) => onName(e.target.value)} />
				</label>
				<label>
					Números por participante
					<input
						aria-label="Números por participante"
						type="number"
						min={1}
						max={100}
						required
						value={quantity}
						onChange={(e) => onQuantity(Number(e.target.value))}
					/>
				</label>
				<div className="raffle-repeat-field">
					<span className="raffle-field-label">Regra de premiação</span>
					<label className="raffle-repeat-rule">
						<input
							type="checkbox"
							aria-label="Permitir que o participante ganhe mais de um prêmio"
							checked={repeat}
							onChange={(e) => onRepeat(e.target.checked)}
						/>
						Permitir mais de um prêmio por participante
					</label>
				</div>
			</div>
			<p>
				O QR Code entrega automaticamente o lote definido. Sem repetição, todos os números de quem já ganhou deixam de concorrer aos
				próximos prêmios.
			</p>
			<RafflePrizeEditor prizes={prizes} onChange={onPrizes} disabled={disabled} onBusyChange={onPhotoLoading} />
		</fieldset>
	);
}
