import { useCallback, useState } from "react";
import { Link } from "react-router-dom";
import { raffleApi, RafflePrintedBatchForm, RafflePrintedRegistration, RaffleIssuedNumbersTable } from "../../features/number-raffles";
import type { RegisterPrintedNumber } from "../../features/number-raffles";
import { useAsyncResource } from "../../shared/hooks/useAsyncResource";
import { useAsyncAction } from "../../shared/hooks/useAsyncAction";
import { FeedbackMessage } from "../../shared/ui/FeedbackMessage";
import { PageState } from "../../shared/ui/PageState";

type Props = { code: string; maximum: number; capacity?: number; registrationOpen: boolean; onChanged: () => Promise<void> };
export function RaffleParticipantsPanel({ code, maximum, capacity = 1000, registrationOpen, onChanged }: Props) {
	const [page, setPage] = useState(1);
	const data = useAsyncResource(useCallback(() => raffleApi.issued(code, page), [code, page]));
	const action = useAsyncAction();
	const printed = useAsyncResource(useCallback(() => raffleApi.printed(code, page), [code, page]));
	const [view, setView] = useState<"printed" | "active">("printed");
	const [batchId, setBatchId] = useState<string>();
	const generate = async (requestId: string, quantity: number) => {
		const result = await action.execute(
			() => raffleApi.generatePrinted(code, requestId, quantity),
			"Lote gerado. Imprima e registre os números antes do sorteio."
		);
		if (!result) return false;
		setBatchId(requestId);
		await printed.reload();
		await onChanged();
		return true;
	};
	const issue = async (request: RegisterPrintedNumber) => {
		const result = await action.execute(() => raffleApi.registerPrinted(code, request), "Número registrado e ativado para o sorteio.");
		if (result) {
			await data.reload();
			await printed.reload();
			await onChanged();
			return true;
		}
		return false;
	};
	const participants = [
		...new Map(
			(data.data ?? [])
				.filter((ticket) => ticket.isPrinted)
				.map((ticket) => [ticket.participantId, { id: ticket.participantId, name: ticket.participantName }])
		).values()
	];
	return (
		<section className="panel">
			<header className="raffle-panel-heading">
				<div>
					<p className="eyebrow">Distribuição e comprovantes</p>
					<h2>Participantes e números</h2>
					<p>Cadastre quem está sem celular e acompanhe as emissões do evento.</p>
				</div>
				<span className="setup-step" aria-hidden="true">
					02
				</span>
			</header>
			<RafflePrintedBatchForm maximumQuantity={capacity} disabled={!registrationOpen || action.isPending} onGenerate={generate} />
			<div className="raffle-printed-links">
				{batchId && (
					<Link
						className="button primary"
						to={`/admin/sorteios/${code}/impressao?mode=printed&batchId=${batchId}`}
						target="_blank"
						rel="noopener noreferrer"
					>
						Imprimir último lote gerado
					</Link>
				)}
				<Link className="button" to={`/admin/sorteios/${code}/impressao?mode=printed`} target="_blank" rel="noopener noreferrer">
					Abrir números gerados para impressão
				</Link>
			</div>
			<FeedbackMessage error={action.error} success={action.success} />
			<p>02 · Registre cada comprovante. Limite: {maximum} número(s) por participante.</p>
			<div className="raffle-participants-grid">
				<RafflePrintedRegistration
					disabled={!registrationOpen || action.isPending}
					participants={participants}
					onRegister={issue}
				/>
				<div className="raffle-issued-panel">
					{!registrationOpen && <p>A emissão está encerrada. Os comprovantes existentes continuam disponíveis para impressão.</p>}
					<nav className="raffle-inventory-nav" aria-label="Tipo de listagem">
						<button
							type="button"
							aria-pressed={view === "printed"}
							onClick={() => {
								setView("printed");
								setPage(1);
							}}
						>
							Números gerados
						</button>
						<button
							type="button"
							aria-pressed={view === "active"}
							onClick={() => {
								setView("active");
								setPage(1);
							}}
						>
							Participações ativas
						</button>
					</nav>
					<PageState
						loading={view === "printed" ? printed.loading : data.loading}
						error={view === "printed" ? printed.error : data.error}
					/>
					<button
						type="button"
						onClick={() => {
							void data.reload();
							void printed.reload();
						}}
					>
						Atualizar números
					</button>
					{view === "active" && data.data && <RaffleIssuedNumbersTable code={code} tickets={data.data} />}
					{view === "printed" && printed.data && printed.data.length > 0 && (
						<div className="raffle-issued-overflow">
							<table className="raffle-issued-table">
								<caption>Números gerados para impressão nesta página</caption>
								<thead>
									<tr>
										<th>Número</th>
										<th>Código</th>
										<th>Situação</th>
										<th>Participante</th>
									</tr>
								</thead>
								<tbody>
									{printed.data.map((item) => (
										<tr key={item.id}>
											<td>{item.number}</td>
											<td>
												<code>{item.code}</code>
											</td>
											<td>{item.registeredAt ? "Ativo" : "Aguardando registro"}</td>
											<td>{item.participantName ?? "Não associado"}</td>
										</tr>
									))}
								</tbody>
							</table>
							{printed.data.length === 0 && <p>Nenhum número gerado. Prepare um lote para impressão acima.</p>}
						</div>
					)}
					{view === "printed" && printed.data?.length === 0 && (
						<div className="raffle-issued-empty">
							<h3>Nenhum número gerado</h3>
							<p>Gere um lote acima para imprimir os comprovantes com QR Code.</p>
						</div>
					)}
					{(page > 1 || (view === "printed" ? printed.data : data.data)?.length === 100) && (
						<nav className="pagination" aria-label="Paginação de números emitidos">
							<button disabled={page === 1} onClick={() => setPage(page - 1)}>
								Página anterior
							</button>
							<span>Página {page}</span>
							<button
								disabled={(view === "printed" ? printed.data : data.data)?.length !== 100}
								onClick={() => setPage(page + 1)}
							>
								Próxima página
							</button>
						</nav>
					)}
				</div>
			</div>
		</section>
	);
}
