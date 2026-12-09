import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { RaffleBoard } from "./RaffleBoard";
import { raffleFixture } from "../tests/raffleFixture";

describe("RaffleBoard", () => {
	it("apresenta número e aguarda revelação sem inventar vencedor", () => {
		render(
			<RaffleBoard
				raffle={raffleFixture({
					extractions: [
						{
							id: "1",
							number: 42,
							position: 1,
							prize: "TV",
							drawnAt: "2026-12-08T12:00:00Z",
							revealedAt: null,
							winnerName: null
						}
					]
				})}
			/>
		);
		expect(screen.getByText("42")).toBeInTheDocument();
		expect(screen.getByText("Aguardando revelação do vencedor")).toBeInTheDocument();
	});
	it("apresenta o nome recebido após revelação", () => {
		render(
			<RaffleBoard
				raffle={raffleFixture({
					extractions: [
						{
							id: "1",
							number: 42,
							position: 1,
							prize: "TV",
							drawnAt: "2026-12-08T12:00:00Z",
							revealedAt: "2026-12-08T12:01:00Z",
							winnerName: "Ana"
						}
					]
				})}
			/>
		);
		expect(screen.getByRole("heading", { name: "Ana" })).toBeInTheDocument();
	});
	it("apresenta a foto do prêmio na espera e durante a extração", () => {
		const data = raffleFixture({
			prizeDetails: [
				{ position: 1, name: "TV", imageDataUrl: "data:image/png;base64,aA==" },
				{ position: 2, name: "Bicicleta", imageDataUrl: null }
			]
		});
		const { rerender } = render(<RaffleBoard raffle={data} />);
		expect(screen.getByRole("img", { name: "Próximo prêmio: TV" })).toBeInTheDocument();
		rerender(
			<RaffleBoard
				raffle={{
					...data,
					extractions: [
						{
							id: "1",
							number: 42,
							position: 1,
							prize: "TV",
							drawnAt: "2026-12-09T00:00:00Z",
							revealedAt: null,
							winnerName: null,
							prizeImageDataUrl: "data:image/png;base64,aA=="
						}
					]
				}}
			/>
		);
		expect(screen.getByRole("img", { name: "Prêmio 1: TV" })).toBeInTheDocument();
		expect(screen.queryByRole("heading", { name: "Ana" })).not.toBeInTheDocument();
	});
});
