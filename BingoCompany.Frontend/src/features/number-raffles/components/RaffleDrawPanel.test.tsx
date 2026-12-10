import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { raffleFixture } from "../tests/raffleFixture";
import { RaffleDrawPanel } from "./RaffleDrawPanel";
describe("RaffleDrawPanel", () => {
	it("apresenta o prêmio inicial e permite consultar a ordem", () => {
		render(<RaffleDrawPanel raffle={raffleFixture()} />);
		expect(screen.getByRole("heading", { name: "Aguardando o sorteio" })).toBeInTheDocument();
		fireEvent.click(screen.getByText("Ordem dos prêmios · 2"));
		expect(screen.getByRole("list")).toHaveTextContent("TV");
		expect(screen.getByRole("list")).toHaveTextContent("Bicicleta");
	});
	it("apresenta número e foto sem antecipar o nome do vencedor", () => {
		const data = raffleFixture({
			status: "Drawing",
			extractions: [
				{
					id: "d1",
					position: 1,
					number: 42,
					prize: "TV",
					prizeImageDataUrl: "data:image/png;base64,photo",
					drawnAt: "2026-12-09T12:00:00Z",
					revealedAt: null,
					winnerName: null
				}
			]
		});
		const { rerender } = render(<RaffleDrawPanel raffle={data} />);
		expect(screen.getByText("42")).toBeInTheDocument();
		expect(screen.getByRole("img", { name: "Prêmio: TV" })).toBeInTheDocument();
		expect(screen.getByText("Aguardando revelação do vencedor")).toBeInTheDocument();
		rerender(
			<RaffleDrawPanel
				raffle={{ ...data, extractions: [{ ...data.extractions[0], winnerName: "Ana", revealedAt: "2026-12-09T12:01:00Z" }] }}
			/>
		);
		expect(screen.getByText("Ana")).toBeInTheDocument();
	});
});
