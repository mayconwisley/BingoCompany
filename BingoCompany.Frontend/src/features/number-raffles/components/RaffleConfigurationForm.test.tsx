import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { raffleFixture } from "../tests/raffleFixture";
import { RaffleConfigurationForm } from "./RaffleConfigurationForm";
describe("RaffleConfigurationForm", () => {
	it("salva a ordem explícita e a revisão usada para editar", async () => {
		const save = vi.fn().mockResolvedValue(true);
		render(<RaffleConfigurationForm raffle={raffleFixture({ revision: 3 })} pending={false} onSave={save} />);
		fireEvent.click(screen.getByText("Configurar prêmios e distribuição"));
		fireEvent.click(screen.getByRole("button", { name: "Mover prêmio 2 para cima" }));
		fireEvent.click(screen.getByRole("button", { name: "Salvar configuração" }));
		await waitFor(() =>
			expect(save).toHaveBeenCalledWith(
				expect.objectContaining({
					expectedRevision: 3,
					prizes: [
						{ position: 1, name: "Bicicleta", imageDataUrl: null },
						{ position: 2, name: "TV", imageDataUrl: null }
					]
				})
			)
		);
	});
	it("bloqueia alterações após fechamento", () => {
		render(<RaffleConfigurationForm raffle={raffleFixture({ status: "Closed" })} pending={false} onSave={vi.fn()} />);
		fireEvent.click(screen.getByText("Configurar prêmios e distribuição"));
		expect(screen.getByRole("button", { name: "Salvar configuração" })).toBeDisabled();
		expect(screen.getByLabelText("Nome do sorteio")).toBeDisabled();
	});
});
