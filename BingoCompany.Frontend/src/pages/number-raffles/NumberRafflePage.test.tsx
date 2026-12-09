import { fireEvent, render, screen } from "@testing-library/react";
import type { ReactNode } from "react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { raffleApi } from "../../features/number-raffles/api/raffleApi";
import { useRaffle } from "../../features/number-raffles/hooks/useRaffle";
import { useSession } from "../../shared/auth/SessionContext";
import { raffleFixture } from "../../features/number-raffles/tests/raffleFixture";
import { NumberRafflePage } from "./NumberRafflePage";
vi.mock("../../features/number-raffles/api/raffleApi", () => ({ raffleApi: { ticket: vi.fn(), join: vi.fn() } }));
vi.mock("../../features/number-raffles/hooks/useRaffle", () => ({ useRaffle: vi.fn() }));
vi.mock("../../shared/auth/SessionContext", () => ({ useSession: vi.fn() }));
vi.mock("../../shared/ui/AppShell", () => ({ AppShell: ({ children }: { children: ReactNode }) => children }));
function mount() {
	render(
		<MemoryRouter initialEntries={["/sorteios/CODE"]}>
			<Routes>
				<Route path="/sorteios/:publicCode" element={<NumberRafflePage />} />
			</Routes>
		</MemoryRouter>
	);
}
describe("NumberRafflePage", () => {
	beforeEach(() => {
		vi.clearAllMocks();
		vi.mocked(useSession).mockReturnValue({ session: { name: "Ana", companyName: "", accountType: "participant" }, isLoading: false });
		vi.mocked(useRaffle).mockReturnValue({
			data: raffleFixture(),
			loading: false,
			error: undefined,
			reload: vi.fn().mockResolvedValue(undefined)
		});
		vi.mocked(raffleApi.ticket).mockResolvedValue(null);
	});
	it("recebe e guarda o número retornado pelo servidor", async () => {
		vi.mocked(raffleApi.join).mockResolvedValue({
			publicCode: "CODE",
			raffleName: "Festa",
			number: 37,
			assignedAt: "2026-12-08T12:00:00Z",
			status: "RegistrationOpen"
		});
		mount();
		const button = await screen.findByRole("button", { name: "Receber meu número" });
		await vi.waitFor(() => expect(button).not.toBeDisabled());
		fireEvent.click(button);
		expect(await screen.findByText("37")).toBeInTheDocument();
		expect(raffleApi.join).toHaveBeenCalledWith("CODE");
	});
	it("recupera a participação existente sem distribuir outro número", async () => {
		vi.mocked(raffleApi.ticket).mockResolvedValue({
			publicCode: "CODE",
			raffleName: "Festa",
			number: 37,
			assignedAt: "2026-12-08T12:00:00Z",
			status: "Closed"
		});
		mount();
		expect(await screen.findByText("37")).toBeInTheDocument();
		expect(raffleApi.join).not.toHaveBeenCalled();
		expect(screen.queryByRole("button", { name: "Receber meu número" })).not.toBeInTheDocument();
	});
	it("orienta autenticação de quem ainda não entrou", () => {
		vi.mocked(useSession).mockReturnValue({ session: undefined, isLoading: false });
		mount();
		expect(screen.getByRole("link", { name: "Entre ou crie uma conta de participante" })).toHaveAttribute(
			"href",
			"/minhas-cartelas?returnTo=%2Fsorteios%2FCODE"
		);
		expect(raffleApi.ticket).not.toHaveBeenCalled();
	});
	it("apresenta todos os números do lote definido pela organização", async () => {
		vi.mocked(useRaffle).mockReturnValue({
			data: raffleFixture({ numbersPerParticipant: 3 }),
			error: undefined,
			loading: false,
			reload: vi.fn()
		});
		vi.mocked(raffleApi.join).mockResolvedValue({
			publicCode: "CODE",
			raffleName: "Festa",
			number: 37,
			numbers: [37, 38, 39],
			assignedAt: "2026-12-09T00:00:00Z",
			status: "RegistrationOpen"
		});
		mount();
		const button = await screen.findByRole("button", { name: "Receber meus 3 números" });
		await vi.waitFor(() => expect(button).toBeEnabled());
		fireEvent.click(button);
		expect(await screen.findByRole("list", { name: "Seus números" })).toHaveTextContent("37");
		expect(screen.getByText("38")).toBeInTheDocument();
		expect(screen.getByText("39")).toBeInTheDocument();
	});
});
