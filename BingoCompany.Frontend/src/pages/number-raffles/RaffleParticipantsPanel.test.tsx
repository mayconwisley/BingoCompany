import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it, vi } from "vitest";
import { raffleApi } from "../../features/number-raffles/api/raffleApi";
import { RaffleParticipantsPanel } from "./RaffleParticipantsPanel";
vi.mock("../../features/number-raffles/api/raffleApi", () => ({
	raffleApi: {
		issued: vi.fn().mockResolvedValue([]),
		printed: vi.fn().mockResolvedValue([]),
		generatePrinted: vi.fn(),
		registerPrinted: vi.fn()
	}
}));
describe("RaffleParticipantsPanel", () => {
	it("gera lote sem nomes e oferece impressão do lote correto", async () => {
		vi.mocked(raffleApi.generatePrinted).mockResolvedValue([]);
		const changed = vi.fn().mockResolvedValue(undefined);
		render(
			<MemoryRouter>
				<RaffleParticipantsPanel code="CODE" maximum={3} registrationOpen onChanged={changed} />
			</MemoryRouter>
		);
		fireEvent.change(screen.getByLabelText("Quantidade de números para impressão"), { target: { value: "20" } });
		fireEvent.click(screen.getByRole("button", { name: "Gerar lote para impressão" }));
		await waitFor(() => expect(raffleApi.generatePrinted).toHaveBeenCalledWith("CODE", expect.any(String), 20));
		const link = await screen.findByRole("link", { name: "Imprimir último lote gerado" });
		expect(link).toHaveAttribute("href", expect.stringContaining("mode=printed&batchId="));
		expect(changed).toHaveBeenCalled();
	});
	it("registra o comprovante lido e recarrega a elegibilidade", async () => {
		vi.mocked(raffleApi.registerPrinted).mockResolvedValue({
			ticketId: "t1",
			participantId: "p1",
			participantName: "Ana",
			number: 42,
			isPrinted: true,
			assignedAt: "2026-12-09T00:00:00Z"
		});
		const changed = vi.fn().mockResolvedValue(undefined);
		render(
			<MemoryRouter>
				<RaffleParticipantsPanel code="CODE" maximum={3} registrationOpen onChanged={changed} />
			</MemoryRouter>
		);
		fireEvent.change(screen.getByLabelText("Código do número impresso"), { target: { value: "PRINTED" } });
		fireEvent.change(screen.getByLabelText("Nome do participante"), { target: { value: "Ana" } });
		fireEvent.click(screen.getByRole("button", { name: "Registrar e ativar número" }));
		await waitFor(() =>
			expect(raffleApi.registerPrinted).toHaveBeenCalledWith("CODE", {
				reference: "PRINTED",
				participantName: "Ana",
				participantId: undefined
			})
		);
		expect(await screen.findByText("Número registrado e ativado para o sorteio.")).toBeInTheDocument();
	});
	it("orienta quando não há números gerados e oculta paginação", async () => {
		render(
			<MemoryRouter>
				<RaffleParticipantsPanel code="CODE" maximum={1} registrationOpen onChanged={vi.fn()} />
			</MemoryRouter>
		);
		expect(await screen.findByRole("heading", { name: "Nenhum número gerado" })).toBeInTheDocument();
		expect(screen.queryByRole("table")).not.toBeInTheDocument();
		expect(screen.queryByRole("navigation", { name: "Paginação de números emitidos" })).not.toBeInTheDocument();
	});
});
