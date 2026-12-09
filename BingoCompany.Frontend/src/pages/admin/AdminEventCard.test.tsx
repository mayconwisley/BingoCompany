import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { AdminEventCard } from "./AdminEventCard";

describe("AdminEventCard", () => {
	it("apresenta identificação, situação e ações recebidas sem buscar dados", () => {
		render(
			<AdminEventCard
				name="Confraternização"
				category="Sorteio de números"
				status="Distribuição aberta"
				publicCode="ABC123"
				createdAt="2026-12-08T12:00:00Z"
				details={
					<div>
						<dt>Intervalo de números</dt>
						<dd>100 a 200</dd>
					</div>
				}
				actions={<a href="/operar">Gerenciar</a>}
			/>
		);
		const card = screen.getByRole("article", { name: "Confraternização" });
		expect(within(card).getByText("ABC123")).toBeInTheDocument();
		expect(within(card).getByText("Distribuição aberta")).toBeInTheDocument();
		expect(within(card).getByText("100 a 200")).toBeInTheDocument();
		expect(within(card).getByRole("link", { name: "Gerenciar" })).toHaveAttribute("href", "/operar");
	});
});
