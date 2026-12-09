import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it, vi } from "vitest";
import { useRaffle } from "../../features/number-raffles/hooks/useRaffle";
import { raffleFixture } from "../../features/number-raffles/tests/raffleFixture";
import { NumberRaffleDisplayPage } from "./NumberRaffleDisplayPage";
vi.mock("../../features/number-raffles/hooks/useRaffle", () => ({ useRaffle: vi.fn() }));
vi.mock("../../features/number-raffles/components/RaffleQrCode", () => ({ RaffleQrCode: () => <p>QR Code de inscrição</p> }));
describe("NumberRaffleDisplayPage", () => {
	it("mostra QR Code durante distribuição e não apresenta controles administrativos", () => {
		vi.mocked(useRaffle).mockReturnValue({ data: raffleFixture(), error: undefined, loading: false, reload: vi.fn() });
		render(
			<MemoryRouter>
				<NumberRaffleDisplayPage />
			</MemoryRouter>
		);
		expect(screen.getByText("QR Code de inscrição")).toBeInTheDocument();
		expect(screen.queryByRole("button", { name: "Sortear próximo número" })).not.toBeInTheDocument();
	});
});
