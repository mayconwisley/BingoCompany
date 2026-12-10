import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { RaffleControls } from "./RaffleControls";
import { raffleFixture } from "../tests/raffleFixture";

describe("RaffleControls", () => {
	it("exige participantes suficientes antes de encerrar distribuição", () => {
		render(<RaffleControls raffle={raffleFixture({ assignedCount: 1, participantCount: 1 })} pending={false} onAction={vi.fn()} />);
		expect(screen.getByRole("button", { name: "Iniciar evento" })).toBeDisabled();
	});
	it("solicita fechamento e início nos estados correspondentes", () => {
		const action = vi.fn();
		const { rerender } = render(<RaffleControls raffle={raffleFixture()} pending={false} onAction={action} />);
		fireEvent.click(screen.getByRole("button", { name: "Iniciar evento" }));
		expect(action).not.toHaveBeenCalled();
		fireEvent.click(screen.getByRole("button", { name: "Confirmar início do evento" }));
		expect(action).toHaveBeenCalledWith("begin");
		rerender(<RaffleControls raffle={raffleFixture({ status: "Closed" })} pending={false} onAction={action} />);
		fireEvent.click(screen.getByRole("button", { name: "Iniciar sorteio" }));
		expect(action).toHaveBeenCalledWith("start");
	});
	it("exige revelação antes da próxima extração", () => {
		const action = vi.fn();
		render(
			<RaffleControls
				raffle={raffleFixture({
					status: "Drawing",
					extractions: [
						{
							id: "draw",
							number: 42,
							position: 1,
							prize: "TV",
							drawnAt: "2026-12-08T12:00:00Z",
							revealedAt: null,
							winnerName: null
						}
					]
				})}
				pending={false}
				onAction={action}
			/>
		);
		expect(screen.queryByRole("button", { name: "Sortear próximo número" })).not.toBeInTheDocument();
		fireEvent.click(screen.getByRole("button", { name: "Revelar vencedor" }));
		expect(action).toHaveBeenCalledWith("reveal");
	});
	it("solicita cancelamento com justificativa", () => {
		const action = vi.fn();
		render(<RaffleControls raffle={raffleFixture()} pending={false} onAction={action} />);
		fireEvent.click(screen.getByText("Cancelar sorteio"));
		expect(screen.getByRole("button", { name: "Confirmar cancelamento" })).toBeDisabled();
		fireEvent.change(screen.getByLabelText("Motivo público do cancelamento"), { target: { value: "Evento adiado" } });
		fireEvent.click(screen.getByRole("button", { name: "Confirmar cancelamento" }));
		expect(action).toHaveBeenCalledWith("cancel", "Evento adiado");
	});
});
