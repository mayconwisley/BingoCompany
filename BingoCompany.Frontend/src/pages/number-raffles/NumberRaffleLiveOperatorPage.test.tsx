import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import type { ReactNode } from "react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { expect, it, vi } from "vitest";
import { raffleApi } from "../../features/number-raffles/api/raffleApi";
import { useRaffle } from "../../features/number-raffles/hooks/useRaffle";
import { raffleFixture } from "../../features/number-raffles/tests/raffleFixture";
import { NumberRaffleLiveOperatorPage } from "./NumberRaffleLiveOperatorPage";
vi.mock("../../features/number-raffles/api/raffleApi", () => ({ raffleApi: { execute: vi.fn() } }));
vi.mock("../../features/number-raffles/hooks/useRaffle", () => ({ useRaffle: vi.fn() }));
vi.mock("../../shared/ui/AppShell", () => ({ AppShell: ({ children }: { children: ReactNode }) => children }));
function open() {
	render(
		<MemoryRouter initialEntries={["/admin/sorteios/CODE/operador"]}>
			<Routes>
				<Route path="/admin/sorteios/:publicCode/operador" element={<NumberRaffleLiveOperatorPage />} />
			</Routes>
		</MemoryRouter>
	);
}
it("inicia somente após confirmação e envia o comando transacional", async () => {
	const reload = vi.fn().mockResolvedValue(undefined);
	vi.mocked(useRaffle).mockReturnValue({ data: raffleFixture(), loading: false, error: undefined, reload });
	vi.mocked(raffleApi.execute).mockResolvedValue(raffleFixture({ status: "Drawing" }));
	open();
	expect(screen.getByRole("heading", { name: "Área do operador" })).toBeInTheDocument();
	fireEvent.click(screen.getByRole("button", { name: "Iniciar evento" }));
	expect(raffleApi.execute).not.toHaveBeenCalled();
	fireEvent.click(screen.getByRole("button", { name: "Confirmar início do evento" }));
	await waitFor(() => expect(raffleApi.execute).toHaveBeenCalledWith("CODE", "begin", expect.any(Object)));
	expect(reload).toHaveBeenCalled();
});
it("sorteia com chave idempotente e posição esperada e mantém atalhos separados", async () => {
	const data = raffleFixture({ status: "Drawing" });
	const reload = vi.fn().mockResolvedValue(undefined);
	vi.mocked(useRaffle).mockReturnValue({ data, loading: false, error: undefined, reload });
	vi.mocked(raffleApi.execute).mockResolvedValue(data);
	open();
	fireEvent.click(screen.getByRole("button", { name: "Sortear próximo número" }));
	await waitFor(() =>
		expect(raffleApi.execute).toHaveBeenCalledWith(
			"CODE",
			"draw",
			expect.objectContaining({ expectedPosition: 1, requestId: expect.any(String) })
		)
	);
	expect(screen.getByRole("link", { name: "Abrir telão" })).toHaveAttribute("target", "_blank");
	expect(screen.getByRole("link", { name: "Voltar à preparação" })).toHaveAttribute("href", "/admin/sorteios/CODE");
});
