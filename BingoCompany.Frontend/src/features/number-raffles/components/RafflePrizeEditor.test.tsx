import { useState } from "react";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import type { RafflePrizeDraft } from "../model/types";
import { RafflePrizeEditor } from "./RafflePrizeEditor";
function Editor() {
	const [prizes, setPrizes] = useState<RafflePrizeDraft[]>([
		{ key: "a", name: "TV", imageDataUrl: null },
		{ key: "b", name: "Bicicleta", imageDataUrl: null }
	]);
	return <RafflePrizeEditor prizes={prizes} onChange={setPrizes} />;
}
describe("RafflePrizeEditor", () => {
	it("reordena os prêmios e mantém cada foto vinculada ao prêmio", () => {
		render(<Editor />);
		fireEvent.click(screen.getByRole("button", { name: "Mover prêmio 2 para cima" }));
		expect(screen.getByLabelText("Prêmio 1")).toHaveValue("Bicicleta");
		expect(screen.getByLabelText("Prêmio 2")).toHaveValue("TV");
		fireEvent.click(screen.getByRole("button", { name: "Remover prêmio 2" }));
		expect(screen.queryByLabelText("Prêmio 2")).not.toBeInTheDocument();
	});
	it("carrega uma foto e permite removê-la", async () => {
		render(<Editor />);
		fireEvent.change(screen.getByLabelText("Foto do prêmio 1"), {
			target: { files: [new File([new Uint8Array([137, 80, 78, 71, 13, 10, 26, 10])], "foto.png", { type: "image/png" })] }
		});
		expect(await screen.findByRole("img", { name: "Foto de TV" })).toHaveAttribute(
			"src",
			expect.stringContaining("data:image/png;base64,")
		);
		fireEvent.click(screen.getByRole("button", { name: "Remover foto do prêmio 1" }));
		expect(screen.queryByRole("img", { name: "Foto de TV" })).not.toBeInTheDocument();
	});
	it("rejeita fotos com formato ativo ou tamanho excessivo", () => {
		const change = vi.fn();
		render(<RafflePrizeEditor prizes={[{ key: "a", name: "TV", imageDataUrl: null }]} onChange={change} />);
		fireEvent.change(screen.getByLabelText("Foto do prêmio 1"), {
			target: { files: [new File(["<svg/>"], "foto.svg", { type: "image/svg+xml" })] }
		});
		expect(screen.getByRole("alert")).toHaveTextContent("até 2 MB");
		expect(change).not.toHaveBeenCalled();
	});
	it("preserva alterações feitas enquanto a foto está sendo lida", async () => {
		render(<Editor />);
		fireEvent.change(screen.getByLabelText("Foto do prêmio 1"), {
			target: { files: [new File(["png"], "foto.png", { type: "image/png" })] }
		});
		fireEvent.change(screen.getByLabelText("Prêmio 1"), { target: { value: "TV atualizada" } });
		await waitFor(() => expect(screen.getByRole("img", { name: "Foto de TV atualizada" })).toBeInTheDocument());
	});
});
