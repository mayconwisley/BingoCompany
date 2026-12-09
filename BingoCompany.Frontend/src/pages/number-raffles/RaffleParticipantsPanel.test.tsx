import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it, vi } from "vitest";
import { raffleApi } from "../../features/number-raffles/api/raffleApi";
import { RaffleParticipantsPanel } from "./RaffleParticipantsPanel";
vi.mock("../../features/number-raffles/api/raffleApi", () => ({ raffleApi: { issued: vi.fn(), issuePrinted: vi.fn() } }));
describe("RaffleParticipantsPanel", () => {
	it("emite números presenciais e recarrega a lista e o estado do sorteio", async () => {
		const changed = vi.fn().mockResolvedValue(undefined);
		vi.mocked(raffleApi.issued).mockResolvedValue([]);
		vi.mocked(raffleApi.issuePrinted).mockResolvedValue([
			{ ticketId: "t1", participantId: "p1", participantName: "Ana", number: 42, isPrinted: true, assignedAt: "2026-12-09T00:00:00Z" }
		]);
		render(
			<MemoryRouter>
				<RaffleParticipantsPanel code="CODE" maximum={3} registrationOpen onChanged={changed} />
			</MemoryRouter>
		);
		fireEvent.change(screen.getByLabelText("Nome do participante"), { target: { value: "Ana" } });
		fireEvent.click(screen.getByRole("button", { name: "Emitir números" }));
		await waitFor(() =>
			expect(raffleApi.issuePrinted).toHaveBeenCalledWith("CODE", expect.objectContaining({ participantName: "Ana", quantity: 3 }))
		);
		await waitFor(() => expect(changed).toHaveBeenCalled());
		expect(await screen.findByText("Números emitidos e registrados na auditoria.")).toBeInTheDocument();
	});
});
