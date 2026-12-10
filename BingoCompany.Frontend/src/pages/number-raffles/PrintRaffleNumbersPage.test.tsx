import { fireEvent, render, screen } from "@testing-library/react";
import type { ReactNode } from "react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { describe, expect, it, vi } from "vitest";
import { raffleApi } from "../../features/number-raffles/api/raffleApi";
import { useRaffle } from "../../features/number-raffles/hooks/useRaffle";
import { raffleFixture } from "../../features/number-raffles/tests/raffleFixture";
import { PrintRaffleNumbersPage } from "./PrintRaffleNumbersPage";
vi.mock("../../features/number-raffles/api/raffleApi", () => ({ raffleApi: { printed: vi.fn(), issued: vi.fn() } }));
vi.mock("../../features/number-raffles/hooks/useRaffle", () => ({ useRaffle: vi.fn() }));
vi.mock("../../shared/ui/AppShell", () => ({ AppShell: ({ children }: { children: ReactNode }) => children }));
describe("PrintRaffleNumbersPage", () => {
	it("mostra os comprovantes autorizados do participante e permite imprimir", async () => {
		vi.mocked(useRaffle).mockReturnValue({ data: raffleFixture(), error: undefined, loading: false, reload: vi.fn() });
		vi.mocked(raffleApi.issued).mockResolvedValue([
			{ ticketId: "t1", participantId: "p1", participantName: "Ana", number: 42, isPrinted: true, assignedAt: "2026-12-09T00:00:00Z" }
		]);
		const print = vi.spyOn(window, "print").mockImplementation(() => undefined);
		render(
			<MemoryRouter initialEntries={["/admin/sorteios/CODE/impressao?participantId=p1"]}>
				<Routes>
					<Route path="/admin/sorteios/:publicCode/impressao" element={<PrintRaffleNumbersPage />} />
				</Routes>
			</MemoryRouter>
		);
		expect(await screen.findByText("42")).toBeInTheDocument();
		expect(screen.getByText("Ana")).toBeInTheDocument();
		expect(raffleApi.issued).toHaveBeenCalledWith("CODE", 1, "p1");
		fireEvent.click(screen.getByRole("button", { name: "Imprimir / salvar PDF" }));
		expect(print).toHaveBeenCalled();
		print.mockRestore();
	});
});

it("imprime números ainda não associados com QR Code e código de registro", async () => {
	vi.mocked(useRaffle).mockReturnValue({ data: raffleFixture(), error: undefined, loading: false, reload: vi.fn() });
	vi.mocked(raffleApi.printed).mockResolvedValue([
		{
			id: "i1",
			code: "A".repeat(32),
			number: 77,
			qrCodeValue: "RAFFLE:" + "B".repeat(32) + ":" + "A".repeat(32) + ":77",
			generatedAt: "2026-12-09T00:00:00Z",
			registeredAt: null,
			participantId: null,
			participantName: null
		}
	]);
	render(
		<MemoryRouter initialEntries={["/admin/sorteios/CODE/impressao?mode=printed&batchId=batch"]}>
			<Routes>
				<Route path="/admin/sorteios/:publicCode/impressao" element={<PrintRaffleNumbersPage />} />
			</Routes>
		</MemoryRouter>
	);
	expect(await screen.findByRole("img", { name: "QR Code do número 77" })).toHaveAttribute(
		"src",
		expect.stringContaining("data:image/png;base64,")
	);
	expect(screen.getByText("Aguardando registro e ativação")).toBeInTheDocument();
	expect(raffleApi.printed).toHaveBeenCalledWith("CODE", 1, "batch", undefined);
});
