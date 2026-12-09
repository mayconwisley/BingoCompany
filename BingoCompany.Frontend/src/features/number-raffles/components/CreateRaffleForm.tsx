import { useState } from "react";
import type { FormEvent } from "react";
import type { RaffleDraft } from "../model/types";

type Props = { pending: boolean; onCreate: (draft: RaffleDraft) => Promise<void> };
export function CreateRaffleForm({ pending, onCreate }: Props) {
	const [name, setName] = useState("");
	const [minimum, setMinimum] = useState("1");
	const [maximum, setMaximum] = useState("1000");
	const [prizes, setPrizes] = useState("");
	const [error, setError] = useState("");
	const submit = async (event: FormEvent<HTMLFormElement>) => {
		event.preventDefault();
		if (pending) return;
		const prizeList = prizes
			.split("\n")
			.map((p) => p.trim())
			.filter(Boolean);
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
			prizeList.length < 1 ||
			prizeList.length > 100 ||
			prizeList.length > end - start + 1 ||
			prizeList.some((p) => p.length > 150)
		) {
			setError("Informe um intervalo de até 10000 números e de 1 a 100 prêmios, respeitando a capacidade do intervalo.");
			return;
		}
		setError("");
		await onCreate({ name: name.trim(), minimum: start, maximum: end, prizes: prizeList });
	};
	return (
		<form className="panel" onSubmit={submit}>
			<h2>Novo sorteio de números</h2>
			<p>Um número por conta de participante. Somente números distribuídos concorrem e cada participante ganha uma única vez.</p>
			<label>
				Nome do sorteio
				<input required maxLength={150} value={name} onChange={(e) => setName(e.target.value)} />
			</label>
			<label>
				Número inicial
				<input type="number" required min={1} max={2147483647} value={minimum} onChange={(e) => setMinimum(e.target.value)} />
			</label>
			<label>
				Número final
				<input type="number" required min={1} max={2147483647} value={maximum} onChange={(e) => setMaximum(e.target.value)} />
			</label>
			<label>
				Prêmios, um por linha
				<textarea required rows={4} value={prizes} onChange={(e) => setPrizes(e.target.value)} />
			</label>
			<p>A ordem das linhas define a ordem dos prêmios. Compartilhe o QR Code após criar o sorteio.</p>
			{error && <p role="alert">{error}</p>}
			<button className="primary" disabled={pending} type="submit">
				{pending ? "Criando..." : "Criar sorteio"}
			</button>
		</form>
	);
}
