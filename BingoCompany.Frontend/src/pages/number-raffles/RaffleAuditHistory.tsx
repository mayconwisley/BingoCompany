import type { RaffleAuditEntry } from "../../features/number-raffles";
import { PageState } from "../../shared/ui/PageState";
import "./raffleAuditHistory.css";

const actionLabels: Record<string, string> = {
	Created: "Sorteio criado",
	ConfigurationUpdated: "Configuração atualizada",
	NumberAssigned: "Números emitidos",
	PrintedNumbersGenerated: "Lote para impressão",
	PrintedNumberRegistered: "Número ativado",
	RegistrationClosed: "Inscrições encerradas",
	Started: "Sorteio iniciado",
	NumberDrawn: "Número sorteado",
	WinnerRevealed: "Vencedor revelado",
	Finished: "Sorteio concluído",
	Cancelled: "Sorteio cancelado"
};

interface Props {
	entries: readonly RaffleAuditEntry[];
	loading: boolean;
	error?: string;
	page: number;
	onRefresh: () => void;
	onPageChange: (page: number) => void;
}

const pageSize = 50;

export function RaffleAuditHistory({ entries, loading, error, page, onRefresh, onPageChange }: Props) {
	return (
		<section className="panel raffle-audit-history" aria-labelledby="raffle-history-title" aria-busy={loading}>
			<header className="raffle-history-header">
				<div>
					<span className="raffle-history-eyebrow">Rastreabilidade do sorteio</span>
					<h2 id="raffle-history-title">Histórico de ações</h2>
					<p>Acompanhe cada etapa, da criação ao resultado.</p>
				</div>
				<button type="button" disabled={loading} onClick={onRefresh}>
					<span aria-hidden="true">↻</span> {loading ? "Atualizando histórico…" : "Atualizar histórico"}
				</button>
			</header>
			<PageState loading={loading} error={error} onRetry={onRefresh} />
			{!loading && !error && entries.length === 0 && (
				<p className="raffle-history-empty" role="status">
					Nenhuma ação registrada nesta página.
				</p>
			)}
			{entries.length > 0 && (
				<ol className="raffle-history-list" aria-label="Ações do sorteio" start={(page - 1) * pageSize + 1}>
					{entries.map((entry) => (
						<li key={entry.id}>
							<time dateTime={entry.occurredAt}>
								<span>{new Date(entry.occurredAt).toLocaleDateString("pt-BR")}</span>
								<strong>{new Date(entry.occurredAt).toLocaleTimeString("pt-BR")}</strong>
							</time>
							<div className="raffle-history-event">
								<span className="raffle-history-badge">{actionLabels[entry.action] ?? "Ação registrada"}</span>
								<p>{entry.details}</p>
							</div>
						</li>
					))}
				</ol>
			)}
			<footer className="raffle-history-footer">
				<span>{entries.length} registro(s) nesta página</span>
				<nav className="pagination" aria-label="Paginação da auditoria">
					<button type="button" disabled={loading || page === 1} onClick={() => onPageChange(page - 1)}>
						Página anterior
					</button>
					<span aria-live="polite" aria-atomic="true">
						Página {page}
					</span>
					<button
						type="button"
						disabled={loading || !!error || entries.length !== pageSize}
						onClick={() => onPageChange(page + 1)}
					>
						Próxima página
					</button>
				</nav>
			</footer>
		</section>
	);
}
