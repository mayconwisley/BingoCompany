import { Link } from "react-router-dom";
import type { RaffleIssuedTicket } from "../model/types";

type Props = { code: string; tickets: RaffleIssuedTicket[] };
export function RaffleIssuedNumbersTable({ code, tickets }: Props) {
	return (
		<div className="raffle-issued-overflow">
			<table className="raffle-issued-table">
				<caption>Números emitidos nesta página</caption>
				<thead>
					<tr>
						<th>Participante</th>
						<th>Número</th>
						<th>Canal</th>
						<th>Comprovantes</th>
					</tr>
				</thead>
				<tbody>
					{tickets.map((ticket) => (
						<tr key={ticket.ticketId}>
							<td>{ticket.participantName}</td>
							<td>{ticket.number}</td>
							<td>{ticket.isPrinted ? "Presencial" : "Digital"}</td>
							<td>
								<Link
									to={`/admin/sorteios/${code}/impressao?participantId=${encodeURIComponent(ticket.participantId)}`}
									target="_blank"
									rel="noopener noreferrer"
								>
									Imprimir números de {ticket.participantName}
								</Link>
							</td>
						</tr>
					))}
				</tbody>
			</table>
			{tickets.length === 0 && <p>Nenhum número nesta página.</p>}
		</div>
	);
}
