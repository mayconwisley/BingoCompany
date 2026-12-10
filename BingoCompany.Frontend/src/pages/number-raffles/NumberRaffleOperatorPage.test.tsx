import { fireEvent, render, screen } from "@testing-library/react";
import type { ReactNode } from "react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { expect, it, vi } from "vitest";
import { useRaffle } from "../../features/number-raffles/hooks/useRaffle";
import { raffleFixture } from "../../features/number-raffles/tests/raffleFixture";
import { NumberRaffleOperatorPage } from "./NumberRaffleOperatorPage";
vi.mock("../../features/number-raffles/api/raffleApi", () => ({
	raffleApi: { execute: vi.fn(), printed: vi.fn().mockResolvedValue([]), issued: vi.fn().mockResolvedValue([]) }
}));
vi.mock("../../features/number-raffles/hooks/useRaffle", () => ({ useRaffle: vi.fn() }));
vi.mock("../../features/number-raffles/components/RaffleQrCode", () => ({ RaffleQrCode: () => null }));
vi.mock("../../shared/ui/AppShell", () => ({ AppShell: ({ children }: { children: ReactNode }) => children }));

it("organiza as tarefas e preserva o formulário ao alternar de seção", () => {
	const reload = vi.fn().mockResolvedValue(undefined);
	vi.mocked(useRaffle).mockReturnValue({ data: raffleFixture(), error: undefined, loading: false, reload });
	render(
		<MemoryRouter initialEntries={["/admin/sorteios/CODE"]}>
			<Routes>
				<Route path="/admin/sorteios/:publicCode" element={<NumberRaffleOperatorPage />} />
			</Routes>
		</MemoryRouter>
	);
	expect(screen.getByRole("heading", { name: "Área do operador" })).toBeInTheDocument();
	expect(screen.getByRole("link", { name: "Abrir área do operador" })).toHaveAttribute("href", "/admin/sorteios/CODE/operador");
	expect(screen.queryByRole("textbox", { name: "Nome do sorteio" })).not.toBeInTheDocument();
	fireEvent.click(screen.getByRole("button", { name: /Prêmios e regras/ }));
	fireEvent.change(screen.getByLabelText("Nome do sorteio"), { target: { value: "Nome em edição" } });
	fireEvent.click(screen.getByRole("button", { name: "Participantes" }));
	expect(screen.getByRole("button", { name: "Registrar e ativar número" })).toBeInTheDocument();
	fireEvent.click(screen.getByRole("button", { name: /Prêmios e regras/ }));
	expect(screen.getByLabelText("Nome do sorteio")).toHaveValue("Nome em edição");
	fireEvent.click(screen.getByRole("button", { name: "Compartilhar" }));
	expect(screen.getByRole("heading", { name: "Compartilhe o sorteio" })).toBeInTheDocument();
	expect(screen.queryByRole("button", { name: "Iniciar evento" })).not.toBeInTheDocument();
});
