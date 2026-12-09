import { useId, useState } from "react";
import type { FormEvent } from "react";
import type { RaffleDraft } from "../model/types";
import "./CreateRaffleForm.css";

type Props = { pending: boolean; onCreate: (draft: RaffleDraft) => Promise<void> };
export function CreateRaffleForm({ pending, onCreate }: Props) {
	const formId = useId();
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
		<section className="panel event-creation" aria-labelledby={`${formId}-title`}>
			<div className="event-creation-heading">
				<span className="event-creation-kicker">Novo evento</span>
				<h2 id={`${formId}-title`}>Configure o próximo sorteio</h2>
				<p>Defina o intervalo de números e a ordem dos prêmios. Depois, compartilhe o QR Code e acompanhe a distribuição.</p>
			</div>
			<form className="event-creation-form" onSubmit={submit}>
				<div className="event-creation-fields raffle-creation-fields">
					<label className="raffle-full-width">
						<span>Nome do sorteio</span>
						<input
							required
							aria-label="Nome do sorteio"
							aria-describedby={`${formId}-name-help`}
							autoComplete="off"
							maxLength={150}
							placeholder="Ex.: Sorteio da confraternização"
							value={name}
							onChange={(e) => setName(e.target.value)}
						/>
						<small id={`${formId}-name-help`}>Identifique o evento na operação e no telão.</small>
					</label>
					<label>
						<span>Número inicial</span>
						<input
							type="number"
							required
							min={1}
							max={2147483647}
							value={minimum}
							onChange={(e) => setMinimum(e.target.value)}
						/>
					</label>
					<label>
						<span>Número final</span>
						<input
							type="number"
							required
							min={1}
							max={2147483647}
							value={maximum}
							onChange={(e) => setMaximum(e.target.value)}
						/>
					</label>
					<label className="raffle-full-width">
						<span>Prêmios, um por linha</span>
						<textarea
							aria-label="Prêmios, um por linha"
							aria-describedby={`${formId}-prizes-help`}
							required
							rows={4}
							placeholder={"Ex.: Vale-presente\nCesta de brindes"}
							value={prizes}
							onChange={(e) => setPrizes(e.target.value)}
						/>
						<small id={`${formId}-prizes-help`}>A ordem das linhas define a ordem dos prêmios. Informe até 100 prêmios.</small>
					</label>
				</div>
				<p className="raffle-registration-rule">
					Um número por conta de participante. Somente números distribuídos concorrem e cada participante ganha uma única vez.
				</p>
				{error && <p role="alert">{error}</p>}
				<div className="event-creation-footer">
					<p>O intervalo pode conter até 10000 números. As inscrições começam após a criação.</p>
					<button className="primary" disabled={pending} type="submit">
						{pending ? "Criando..." : "Criar sorteio"}
					</button>
				</div>
			</form>
		</section>
	);
}
