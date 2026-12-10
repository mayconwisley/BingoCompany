import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { expect, it, vi } from "vitest";
import { RafflePrintedBatchForm } from "./RafflePrintedBatchForm";
it("reutiliza a chave de geração ao repetir uma tentativa que falhou", async () => {
	const generate = vi.fn().mockResolvedValue(false);
	render(<RafflePrintedBatchForm disabled={false} onGenerate={generate} />);
	fireEvent.click(screen.getByRole("button", { name: "Gerar lote para impressão" }));
	await waitFor(() => expect(generate).toHaveBeenCalledTimes(1));
	fireEvent.click(screen.getByRole("button", { name: "Gerar lote para impressão" }));
	await waitFor(() => expect(generate).toHaveBeenCalledTimes(2));
	expect(generate.mock.calls[0]).toEqual(generate.mock.calls[1]);
});
