import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { RaffleSettingsFields } from "./RaffleSettingsFields";
describe("RaffleSettingsFields", () => {
	it("expõe quantidade e regra de repetição como configurações independentes", () => {
		const quantity = vi.fn();
		const repeat = vi.fn();
		render(
			<RaffleSettingsFields
				name="Festa"
				quantity={1}
				repeat={false}
				prizes={[{ key: "a", name: "TV", imageDataUrl: null }]}
				onName={vi.fn()}
				onQuantity={quantity}
				onRepeat={repeat}
				onPrizes={vi.fn()}
			/>
		);
		fireEvent.change(screen.getByLabelText("Números por participante"), { target: { value: "3" } });
		expect(quantity).toHaveBeenCalledWith(3);
		fireEvent.click(screen.getByRole("checkbox", { name: "Permitir que o participante ganhe mais de um prêmio" }));
		expect(repeat).toHaveBeenCalledWith(true);
	});
});
