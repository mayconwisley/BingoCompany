import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { RaffleManualRegistration } from "./RaffleManualRegistration";
describe("RaffleManualRegistration", () => {
	it("emite lote presencial e reutiliza a chave em uma tentativa recuperável", async () => {
		const issue = vi.fn().mockResolvedValue(false);
		render(<RaffleManualRegistration maximum={3} disabled={false} participants={[]} onIssue={issue} />);
		fireEvent.change(screen.getByLabelText("Nome do participante"), { target: { value: "Ana" } });
		fireEvent.change(screen.getByLabelText("Quantidade de números"), { target: { value: "2" } });
		fireEvent.click(screen.getByRole("button", { name: "Emitir números" }));
		await waitFor(() => expect(issue).toHaveBeenCalledTimes(1));
		fireEvent.click(screen.getByRole("button", { name: "Emitir números" }));
		await waitFor(() => expect(issue).toHaveBeenCalledTimes(2));
		expect(issue.mock.calls[0][0]).toEqual(issue.mock.calls[1][0]);
		expect(issue.mock.calls[0][0]).toEqual(
			expect.objectContaining({ participantName: "Ana", quantity: 2, requestId: expect.any(String) })
		);
	});
	it("seleciona uma participação existente para completar seus números", async () => {
		const issue = vi.fn().mockResolvedValue(true);
		render(<RaffleManualRegistration maximum={3} disabled={false} participants={[{ id: "p1", name: "Ana" }]} onIssue={issue} />);
		fireEvent.change(screen.getByLabelText("Participante presencial"), { target: { value: "p1" } });
		fireEvent.change(screen.getByLabelText("Quantidade de números"), { target: { value: "1" } });
		fireEvent.click(screen.getByRole("button", { name: "Emitir números" }));
		await waitFor(() =>
			expect(issue).toHaveBeenCalledWith(expect.objectContaining({ participantId: "p1", participantName: "Ana", quantity: 1 }))
		);
	});
});
