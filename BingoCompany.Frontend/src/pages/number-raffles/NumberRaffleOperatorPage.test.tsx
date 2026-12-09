import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import type { ReactNode } from "react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { describe, expect, it, vi } from "vitest";
import { raffleApi } from "../../features/number-raffles/api/raffleApi";
import { useRaffle } from "../../features/number-raffles/hooks/useRaffle";
import { raffleFixture } from "../../features/number-raffles/tests/raffleFixture";
import { NumberRaffleOperatorPage } from "./NumberRaffleOperatorPage";
vi.mock("../../features/number-raffles/api/raffleApi", () => ({ raffleApi: { execute: vi.fn(), issued: vi.fn().mockResolvedValue([]) } }));
vi.mock("../../features/number-raffles/hooks/useRaffle", () => ({ useRaffle: vi.fn() }));
vi.mock("../../features/number-raffles/components/RaffleQrCode", () => ({ RaffleQrCode: () => null }));
vi.mock("../../shared/ui/AppShell", () => ({ AppShell: ({ children }: { children: ReactNode }) => children }));
describe("NumberRaffleOperatorPage", () => {
	it("envia posição esperada e chave idempotente, depois recarrega a API", async () => {
		const data = raffleFixture({ status: "Drawing" });
		const reload = vi.fn().mockResolvedValue(undefined);
		vi.mocked(useRaffle).mockReturnValue({ data, error: undefined, loading: false, reload });
		vi.mocked(raffleApi.execute).mockResolvedValue(data);
		render(
			<MemoryRouter initialEntries={["/admin/sorteios/CODE"]}>
				<Routes>
					<Route path="/admin/sorteios/:publicCode" element={<NumberRaffleOperatorPage />} />
				</Routes>
			</MemoryRouter>
		);
		fireEvent.click(screen.getByRole("button", { name: "Sortear próximo número" }));
		await waitFor(() =>
			expect(raffleApi.execute).toHaveBeenCalledWith(
				"CODE",
				"draw",
				expect.objectContaining({ expectedPosition: 1, requestId: expect.any(String) })
			)
		);
		expect(reload).toHaveBeenCalled();
		expect(screen.getByRole("link", { name: "Abrir telão" })).toHaveAttribute("target", "_blank");
	});
});
