import { Link } from "react-router-dom";
import type { RaffleIssuedTicket } from "../model/types";

type Props = { code: string; tickets: RaffleIssuedTicket[] };
export function RaffleIssuedNumbersTable({ code, tickets }: Props) {
	if (tickets.length === 0)
		return (
			<div className="raffle-issued-empty" role="status">
				<span aria-hidden="true">Nº</span>
				<h3>Nenhum número nesta página</h3>
				<p>Os números recebidos pelo QR Code e as emissões presenciais aparecem aqui.</p>
			</div>
		);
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
		</div>
	);
}
