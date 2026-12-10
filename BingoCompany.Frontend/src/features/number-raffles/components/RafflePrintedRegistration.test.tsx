import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { expect, it, vi } from "vitest";
import { RafflePrintedRegistration } from "./RafflePrintedRegistration";
it("associa código a participante existente sem gerar outro número", async () => {
	const register = vi.fn().mockResolvedValue(true);
	render(<RafflePrintedRegistration disabled={false} participants={[{ id: "p1", name: "Ana" }]} onRegister={register} />);
	fireEvent.change(screen.getByLabelText("Código do número impresso"), { target: { value: "RAFFLE:code" } });
	fireEvent.change(screen.getByLabelText("Participante presencial"), { target: { value: "p1" } });
	fireEvent.click(screen.getByRole("button", { name: "Registrar e ativar número" }));
	await waitFor(() => expect(register).toHaveBeenCalledWith({ reference: "RAFFLE:code", participantId: "p1", participantName: "Ana" }));
	expect(screen.getByLabelText("Código do número impresso")).toHaveValue("");
});
