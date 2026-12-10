import { fireEvent, render, screen, within, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { raffleApi } from "../../features/number-raffles";
import { NumberRafflesPanel } from "./NumberRafflesPanel";
vi.mock("../../features/number-raffles/api/raffleApi", () => ({ raffleApi: { list: vi.fn(), create: vi.fn() } }));
const summary = {
	id: "1",
	name: "Sorteio da empresa",
	publicCode: "CODE",
	minimum: 100,
	maximum: 200,
	status: "RegistrationOpen" as const,
	createdAt: "2026-12-08T12:00:00Z"
};
describe("NumberRafflesPanel", () => {
	beforeEach(() => {
		vi.clearAllMocks();
		vi.mocked(raffleApi.list).mockResolvedValue([summary]);
	});
	it("mostra cartões com código, intervalo e atalhos da modalidade", async () => {
		render(
			<MemoryRouter>
				<NumberRafflesPanel />
			</MemoryRouter>
		);
		const card = await screen.findByRole("article", { name: "Sorteio da empresa" });
		expect(within(card).getByText("CODE")).toBeInTheDocument();
		expect(within(card).getByText("100 a 200")).toBeInTheDocument();
		expect(within(card).getByRole("link", { name: "Gerenciar sorteio" })).toHaveAttribute("href", "/admin/sorteios/CODE");
		expect(within(card).getByRole("link", { name: "Área do operador" })).toHaveAttribute("href", "/admin/sorteios/CODE/operador");
		expect(within(card).getByRole("link", { name: "Abrir telão" })).toHaveAttribute("target", "_blank");
		expect(within(card).getByRole("link", { name: "Auditoria" })).toHaveAttribute("href", "/sorteios/CODE/auditoria");
	});
	it.each(["Finished", "Cancelled"] as const)("mantém auditoria e bloqueia telão quando %s", async (status) => {
		vi.mocked(raffleApi.list).mockResolvedValue([{ ...summary, status }]);
		render(
			<MemoryRouter>
				<NumberRafflesPanel />
			</MemoryRouter>
		);
		expect(await screen.findByRole("button", { name: "Abrir telão" })).toBeDisabled();
		expect(screen.getByRole("link", { name: "Auditoria" })).toBeInTheDocument();
	});
	it("busca a próxima página sem misturar registros entre modalidades", async () => {
		vi.mocked(raffleApi.list)
			.mockResolvedValueOnce(
				Array.from({ length: 20 }, (_, index) => ({
					...summary,
					id: String(index),
					publicCode: `CODE${index}`,
					name: `Sorteio ${index}`
				}))
			)
			.mockResolvedValueOnce([]);
		render(
			<MemoryRouter>
				<NumberRafflesPanel />
			</MemoryRouter>
		);
		fireEvent.click(await screen.findByRole("button", { name: "Próxima página" }));
		await waitFor(() => expect(raffleApi.list).toHaveBeenLastCalledWith(2));
		expect(await screen.findByText("Nenhum sorteio nesta página.")).toBeInTheDocument();
		expect(screen.getByRole("button", { name: "Página anterior" })).toBeEnabled();
		expect(screen.getByRole("button", { name: "Próxima página" })).toBeDisabled();
	});
});
