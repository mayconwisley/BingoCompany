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
});
