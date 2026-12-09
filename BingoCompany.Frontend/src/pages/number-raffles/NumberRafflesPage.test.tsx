import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import type { ReactNode } from "react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { describe, expect, it, vi } from "vitest";
import { raffleApi } from "../../features/number-raffles/api/raffleApi";
import { NumberRafflesPage } from "./NumberRafflesPage";
vi.mock("../../features/number-raffles/api/raffleApi", () => ({ raffleApi: { list: vi.fn(), create: vi.fn() } }));
vi.mock("../../shared/ui/AppShell", () => ({ AppShell: ({ children }: { children: ReactNode }) => children }));
describe("NumberRafflesPage", () => {
	it("lista sorteios e abre a operação após criar", async () => {
		vi.mocked(raffleApi.list).mockResolvedValue([]);
		vi.mocked(raffleApi.create).mockResolvedValue({
			id: "1",
			name: "Festa",
			minimum: 1,
			maximum: 1000,
			status: "RegistrationOpen",
			publicCode: "CODE",
			createdAt: "2026-12-08T12:00:00Z"
		});
		render(
			<MemoryRouter initialEntries={["/admin/sorteios"]}>
				<Routes>
					<Route path="/admin/sorteios" element={<NumberRafflesPage />} />
					<Route path="/admin/sorteios/CODE" element={<h1>Operação criada</h1>} />
				</Routes>
			</MemoryRouter>
		);
		expect(await screen.findByText("Nenhum sorteio nesta página.")).toBeInTheDocument();
		fireEvent.change(screen.getByLabelText("Nome do sorteio"), { target: { value: "Festa" } });
		fireEvent.change(screen.getByLabelText("Prêmio 1"), { target: { value: "TV" } });
		fireEvent.click(screen.getByRole("button", { name: "Criar sorteio" }));
		await waitFor(() =>
			expect(raffleApi.create).toHaveBeenCalledWith(
				expect.objectContaining({ name: "Festa", minimum: 1, maximum: 1000, prizes: ["TV"] })
			)
		);
		expect(await screen.findByRole("heading", { name: "Operação criada" })).toBeInTheDocument();
	});
});
