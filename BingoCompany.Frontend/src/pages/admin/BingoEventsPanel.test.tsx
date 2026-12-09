import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it, vi } from "vitest";
import { bingoApi } from "../../features/bingo";
import { ApiError } from "../../shared/api/httpClient";
import { BingoEventsPanel } from "./BingoEventsPanel";
vi.mock("../../features/bingo/api/bingoApi", () => ({ bingoApi: { listEvents: vi.fn(), createEvent: vi.fn() } }));
describe("BingoEventsPanel", () => {
	it("permite repetir a consulta após uma falha recuperável", async () => {
		vi.mocked(bingoApi.listEvents)
			.mockRejectedValueOnce(new ApiError("Conexão indisponível", 0))
			.mockResolvedValueOnce({ items: [], page: 1, pageSize: 12, totalItems: 0, totalPages: 0 });
		render(
			<MemoryRouter>
				<BingoEventsPanel />
			</MemoryRouter>
		);
		fireEvent.click(await screen.findByRole("button", { name: "Tentar novamente" }));
		expect(await screen.findByText("Nenhum evento cadastrado")).toBeInTheDocument();
		expect(bingoApi.listEvents).toHaveBeenCalledTimes(2);
	});
});
