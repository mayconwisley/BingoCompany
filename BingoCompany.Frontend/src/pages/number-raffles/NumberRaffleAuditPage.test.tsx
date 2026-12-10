import { fireEvent, render, screen } from "@testing-library/react";
import type { ReactNode } from "react";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it, vi } from "vitest";
import { raffleApi } from "../../features/number-raffles/api/raffleApi";
import { useRaffle } from "../../features/number-raffles/hooks/useRaffle";
import { verifyRaffle } from "../../features/number-raffles/services/verifyRaffle";
import { raffleFixture } from "../../features/number-raffles/tests/raffleFixture";
import { NumberRaffleAuditPage } from "./NumberRaffleAuditPage";
vi.mock("../../features/number-raffles/api/raffleApi", () => ({ raffleApi: { audit: vi.fn() } }));
vi.mock("../../features/number-raffles/hooks/useRaffle", () => ({ useRaffle: vi.fn() }));
vi.mock("../../features/number-raffles/services/verifyRaffle", () => ({ verifyRaffle: vi.fn() }));
vi.mock("../../shared/ui/AppShell", () => ({ AppShell: ({ children }: { children: ReactNode }) => children }));
describe("NumberRaffleAuditPage", () => {
	it("exibe histórico e permite verificar e baixar comprovante encerrado", async () => {
		vi.mocked(useRaffle).mockReturnValue({
			data: raffleFixture({ status: "Finished", verificationPayload: "{}" }),
			error: undefined,
			loading: false,
			reload: vi.fn()
		});
		vi.mocked(raffleApi.audit).mockResolvedValue([
			{ id: "1", action: "Created", details: "Sorteio criado", occurredAt: "2026-12-08T12:00:00Z" }
		]);
		vi.mocked(verifyRaffle).mockResolvedValue(true);
		render(
			<MemoryRouter>
				<NumberRaffleAuditPage />
			</MemoryRouter>
		);
		expect(await screen.findByText("Sorteio criado", { selector: "p" })).toBeInTheDocument();
		fireEvent.click(screen.getByRole("button", { name: "Verificar comprovante" }));
		expect(await screen.findByText(/Comprovante válido/)).toBeInTheDocument();
		expect(screen.getByRole("link", { name: "Baixar comprovante" })).toHaveAttribute("download");
	});
});
