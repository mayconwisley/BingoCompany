import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { CreateRaffleForm } from "./CreateRaffleForm";

describe("CreateRaffleForm", () => {
	it("envia intervalo e prêmios na ordem informada", async () => {
		const create = vi.fn().mockResolvedValue(undefined);
		render(<CreateRaffleForm pending={false} onCreate={create} />);
		fireEvent.change(screen.getByLabelText("Nome do sorteio"), { target: { value: "Festa" } });
		fireEvent.change(screen.getByLabelText("Prêmio 1"), { target: { value: "TV" } });
		fireEvent.click(screen.getByRole("button", { name: "Adicionar prêmio" }));
		fireEvent.change(screen.getByLabelText("Prêmio 2"), { target: { value: "Bicicleta" } });
		fireEvent.click(screen.getByRole("button", { name: "Criar sorteio" }));
		await waitFor(() =>
			expect(create).toHaveBeenCalledWith(
				expect.objectContaining({
					name: "Festa",
					minimum: 1,
					maximum: 1000,
					prizes: ["TV", "Bicicleta"],
					numbersPerParticipant: 1,
					allowRepeatWinners: false
				})
			)
		);
	});
	it("rejeita intervalo maior que a capacidade", () => {
		const create = vi.fn();
		render(<CreateRaffleForm pending={false} onCreate={create} />);
		fireEvent.change(screen.getByLabelText("Nome do sorteio"), { target: { value: "Festa" } });
		fireEvent.change(screen.getByLabelText("Número final"), { target: { value: "10001" } });
		fireEvent.change(screen.getByLabelText("Prêmio 1"), { target: { value: "TV" } });
		fireEvent.click(screen.getByRole("button", { name: "Criar sorteio" }));
		expect(screen.getByRole("alert")).toHaveTextContent("até 10000");
		expect(create).not.toHaveBeenCalled();
	});
	it("desabilita submissões durante criação", () => {
		render(<CreateRaffleForm pending onCreate={vi.fn()} />);
		expect(screen.getByRole("button", { name: "Criando..." })).toBeDisabled();
	});
});
