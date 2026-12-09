import { render, screen } from "@testing-library/react";
import type { ReactNode } from "react";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it, vi } from "vitest";
import { raffleApi } from "../../features/number-raffles/api/raffleApi";
import { MyNumbersPage } from "./MyNumbersPage";
vi.mock("../../features/number-raffles/api/raffleApi", () => ({ raffleApi: { mine: vi.fn() } }));
vi.mock("../../shared/auth/SessionContext", () => ({ useSession: () => ({ session: { accountType: "participant" } }) }));
vi.mock("../../shared/ui/AppShell", () => ({ AppShell: ({ children }: { children: ReactNode }) => children }));
describe("MyNumbersPage", () => {
	it("recupera números persistidos da conta e oferece acesso ao sorteio", async () => {
		vi.mocked(raffleApi.mine).mockResolvedValue([
			{ publicCode: "CODE", raffleName: "Festa", number: 37, assignedAt: "2026-12-08T12:00:00Z", status: "Closed" }
		]);
		render(
			<MemoryRouter>
				<MyNumbersPage />
			</MemoryRouter>
		);
		expect(await screen.findByText("37")).toBeInTheDocument();
		expect(screen.getByRole("link", { name: "Festa" })).toHaveAttribute("href", "/sorteios/CODE");
	});
});
