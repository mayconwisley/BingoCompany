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

it("destaca prêmio e esconde o QR Code depois do fechamento", () => {
	vi.mocked(useRaffle).mockReturnValue({
		data: raffleFixture({
			status: "Closed",
			prizeDetails: [
				{ position: 1, name: "TV", imageDataUrl: "data:image/png;base64,photo" },
				{ position: 2, name: "Bicicleta", imageDataUrl: null }
			]
		}),
		error: undefined,
		loading: false,
		reload: vi.fn()
	});
	render(
		<MemoryRouter>
			<NumberRaffleDisplayPage />
		</MemoryRouter>
	);
	expect(screen.getByRole("heading", { name: "TV" })).toBeInTheDocument();
	expect(screen.getByRole("img", { name: "Prêmio em disputa: TV" })).toBeInTheDocument();
	expect(screen.queryByText("QR Code de inscrição")).not.toBeInTheDocument();
	expect(screen.getByText("Aguardando a primeira extração")).toBeInTheDocument();
});
it("apresenta número acima de 75 e aguarda revelação sem antecipar o nome", () => {
	const data = raffleFixture({
		status: "Drawing",
		maximum: 1000,
		extractions: [
			{
				id: "d1",
				position: 1,
				number: 999,
				prize: "TV",
				drawnAt: "2026-12-09T00:00:00Z",
				revealedAt: null,
				winnerName: "Nome ainda oculto"
			}
		]
	});
	vi.mocked(useRaffle).mockReturnValue({ data, error: undefined, loading: false, reload: vi.fn() });
	const view = render(
		<MemoryRouter>
			<NumberRaffleDisplayPage />
		</MemoryRouter>
	);
	expect(screen.getByRole("heading", { name: "Quem será o ganhador?" })).toBeInTheDocument();
	expect(screen.queryByText("Nome ainda oculto")).not.toBeInTheDocument();
	expect(screen.getAllByText("999").length).toBeGreaterThan(0);
	vi.mocked(useRaffle).mockReturnValue({
		data: { ...data, extractions: [{ ...data.extractions[0], revealedAt: "2026-12-09T00:01:00Z", winnerName: "Ana" }] },
		error: undefined,
		loading: false,
		reload: vi.fn()
	});
	view.rerender(
		<MemoryRouter>
			<NumberRaffleDisplayPage />
		</MemoryRouter>
	);
	expect(screen.getByRole("heading", { name: "Ana" })).toBeInTheDocument();
	expect(screen.getByText("Aguardando o operador continuar o sorteio.")).toBeInTheDocument();
});
it("mostra encerramento após a última revelação e mantém os resultados", () => {
	vi.mocked(useRaffle).mockReturnValue({
		data: raffleFixture({
			status: "Finished",
			extractions: [
				{
					id: "d1",
					position: 1,
					number: 42,
					prize: "TV",
					drawnAt: "2026-12-09T00:00:00Z",
					revealedAt: "2026-12-09T00:01:00Z",
					winnerName: "Ana"
				}
			]
		}),
		error: undefined,
		loading: false,
		reload: vi.fn()
	});
	render(
		<MemoryRouter>
			<NumberRaffleDisplayPage />
		</MemoryRouter>
	);
	expect(screen.getByText("Sorteio concluído. Parabéns aos ganhadores!")).toBeInTheDocument();
	expect(screen.getByRole("list", { name: "Números premiados" })).toHaveTextContent("42");
});
it("apresenta cancelamento sem manter a celebração do último vencedor", () => {
	vi.mocked(useRaffle).mockReturnValue({
		data: raffleFixture({ status: "Cancelled" }),
		error: undefined,
		loading: false,
		reload: vi.fn()
	});
	render(
		<MemoryRouter>
			<NumberRaffleDisplayPage />
		</MemoryRouter>
	);
	expect(screen.getByRole("heading", { name: "Sorteio cancelado" })).toBeInTheDocument();
	expect(screen.queryByText("QR Code de inscrição")).not.toBeInTheDocument();
});
