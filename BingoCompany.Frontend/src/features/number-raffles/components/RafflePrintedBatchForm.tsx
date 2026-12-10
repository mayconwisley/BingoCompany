import { useRef, useState } from "react";
import type { FormEvent } from "react";
type Props = { disabled: boolean; maximumQuantity?: number; onGenerate: (requestId: string, quantity: number) => Promise<boolean> };
export function RafflePrintedBatchForm({ disabled, onGenerate, maximumQuantity = 1000 }: Props) {
	const [quantity, setQuantity] = useState(Math.min(10, maximumQuantity));
	const request = useRef<{ id: string; quantity: number } | undefined>(undefined);
	const submit = async (event: FormEvent<HTMLFormElement>) => {
		event.preventDefault();
		if (disabled) return;
		if (request.current?.quantity !== quantity) request.current = { id: crypto.randomUUID(), quantity };
		if (await onGenerate(request.current.id, quantity)) request.current = undefined;
	};
	return (
		<form className="raffle-printed-generator" onSubmit={submit}>
			<div>
				<p className="eyebrow">01 · Preparar os comprovantes</p>
				<h3>Gerar números para impressão</h3>
				<p>Gere o lote e entregue os comprovantes. Só concorrem os números registrados e ativados antes do fechamento.</p>
			</div>
			<div className="raffle-batch-controls">
				<label>
					Quantidade do lote
					<input
						type="number"
						aria-label="Quantidade de números para impressão"
						min={1}
						max={Math.min(1000, maximumQuantity)}
						required
						value={quantity}
						disabled={disabled}
						onChange={(event) => setQuantity(Number(event.target.value))}
					/>
				</label>
				<button className="primary" disabled={disabled}>
					Gerar lote para impressão
				</button>
			</div>
		</form>
	);
}
