import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it } from "vitest";
import { RaffleIssuedNumbersTable } from "./RaffleIssuedNumbersTable";
describe("RaffleIssuedNumbersTable", () => {
	it("oferece impressão por participação sem expor identificadores de conta", () => {
		render(
			<MemoryRouter>
				<RaffleIssuedNumbersTable
					code="CODE"
					tickets={[
						{
							ticketId: "t1",
							participantId: "p1",
							participantName: "Ana",
							number: 42,
							isPrinted: true,
							assignedAt: "2026-12-09T00:00:00Z"
						}
					]}
				/>
			</MemoryRouter>
		);
		expect(screen.getByText("42")).toBeInTheDocument();
		expect(screen.getByText("Presencial")).toBeInTheDocument();
		expect(screen.getByRole("link", { name: "Imprimir números de Ana" })).toHaveAttribute(
			"href",
			"/admin/sorteios/CODE/impressao?participantId=p1"
		);
	});
});
