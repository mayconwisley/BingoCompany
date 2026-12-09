import { NavLink } from "react-router-dom";
import { AppShell } from "../../shared/ui/AppShell";
import { BingoEventsPanel } from "./BingoEventsPanel";
import { NumberRafflesPanel } from "./NumberRafflesPanel";
import "./admin-events.css";

type Props = { modality?: "bingo" | "number-raffle" };

export function AdminPage({ modality = "bingo" }: Props) {
	return (
		<AppShell>
			<main className="admin-page">
				<header className="pagehead admin-pagehead">
					<div>
						<p className="eyebrow">Central de eventos</p>
						<h1>Administração</h1>
						<p className="subtitle">
							Crie um bingo ou um sorteio de números e acompanhe inscrições, operação e auditoria em um só lugar.
						</p>
					</div>
				</header>
				<nav className="event-modality-navigation" aria-label="Modalidade do evento">
					<NavLink to="/admin" end className="event-modality-option" aria-label="Bingo">
						<span className="event-modality-icon" aria-hidden="true">
							B
						</span>
						<span>
							<strong>Bingo</strong>
							<small>Cartelas, pedras e rodadas com prêmios.</small>
						</span>
					</NavLink>
					<NavLink to="/admin/sorteios" end className="event-modality-option" aria-label="Sorteios de números">
						<span className="event-modality-icon" aria-hidden="true">
							N
						</span>
						<span>
							<strong>Sorteios de números</strong>
							<small>Número por participante, QR Code e extrações auditáveis.</small>
						</span>
					</NavLink>
				</nav>
				{modality === "bingo" ? <BingoEventsPanel /> : <NumberRafflesPanel />}
			</main>
		</AppShell>
	);
}
