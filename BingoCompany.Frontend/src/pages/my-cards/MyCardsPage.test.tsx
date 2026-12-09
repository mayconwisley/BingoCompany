import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import type { ReactNode } from "react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { describe, expect, it, vi } from "vitest";
import { authApi } from "../../features/bingo";
import { MyCardsPage } from "./MyCardsPage";

vi.mock("../../features/bingo", () => ({
	authApi: { participantLogin: vi.fn(), participantRegister: vi.fn() },
	bingoApi: { activateDigitalCard: vi.fn(), getMyCards: vi.fn() }
}));
vi.mock("../../shared/auth/SessionContext", () => ({ useSession: () => ({ session: undefined, isLoading: false }) }));
vi.mock("../../shared/auth/session", () => ({ saveSession: vi.fn() }));
vi.mock("../../shared/ui/AppShell", () => ({ AppShell: ({ children }: { children: ReactNode }) => children }));

describe("MyCardsPage", () => {
	it("permite mostrar e ocultar a senha da conta de participante", () => {
		render(
			<MemoryRouter>
				<MyCardsPage />
			</MemoryRouter>
		);

		const password = screen.getByLabelText("Senha");
		expect(password).toHaveAttribute("type", "password");

		fireEvent.click(screen.getByRole("button", { name: "Mostrar senha" }));

		expect(password).toHaveAttribute("type", "text");
		expect(screen.getByRole("button", { name: "Ocultar senha" })).toBeInTheDocument();
	});
	it("mantém o cadastro disponível sem a classe de navegação oculta no celular", () => {
		render(
			<MemoryRouter>
				<MyCardsPage />
			</MemoryRouter>
		);
		const register = screen.getByRole("button", { name: "Criar conta de participante" });
		expect(register).not.toHaveClass("navlink");
		fireEvent.click(register);
		expect(screen.getByLabelText("Seu nome")).toBeInTheDocument();
		expect(screen.getByRole("button", { name: "Criar conta" })).toBeInTheDocument();
	});
	it("retorna ao sorteio de números após cadastrar a conta", async () => {
		vi.mocked(authApi.participantRegister).mockResolvedValue({ name: "Ana de Teste" });
		render(
			<MemoryRouter initialEntries={["/minhas-cartelas?returnTo=%2Fsorteios%2FCODE"]}>
				<Routes>
					<Route path="/minhas-cartelas" element={<MyCardsPage />} />
					<Route path="/sorteios/CODE" element={<h1>Participar do sorteio</h1>} />
				</Routes>
			</MemoryRouter>
		);
		expect(screen.getByRole("heading", { name: "Conta de participante" })).toBeInTheDocument();
		fireEvent.click(screen.getByRole("button", { name: "Criar conta de participante" }));
		fireEvent.change(screen.getByLabelText("Seu nome"), { target: { value: "Ana de Teste" } });
		fireEvent.change(screen.getByLabelText("E-mail"), { target: { value: "ana@example.invalid" } });
		fireEvent.change(screen.getByLabelText("Senha"), { target: { value: "TesteSeguro2026!" } });
		fireEvent.click(screen.getByRole("button", { name: "Criar conta" }));
		await waitFor(() =>
			expect(authApi.participantRegister).toHaveBeenCalledWith("Ana de Teste", "ana@example.invalid", "TesteSeguro2026!")
		);
		expect(await screen.findByRole("heading", { name: "Participar do sorteio" })).toBeInTheDocument();
	});
});
