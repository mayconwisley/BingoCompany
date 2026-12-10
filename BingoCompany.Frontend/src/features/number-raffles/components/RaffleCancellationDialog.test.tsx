import { fireEvent, render, screen } from "@testing-library/react";
import { expect, it, vi } from "vitest";
import { RaffleCancellationDialog } from "./RaffleCancellationDialog";

it("permite desistir sem cancelar o sorteio", () => {
	const close = vi.fn();
	const confirm = vi.fn();
	render(<RaffleCancellationDialog pending={false} onClose={close} onConfirm={confirm} />);
	expect(screen.getByRole("dialog", { name: "Cancelar sorteio?" })).toBeInTheDocument();
	fireEvent.click(screen.getByRole("button", { name: "Manter sorteio" }));
	expect(close).toHaveBeenCalledOnce();
	expect(confirm).not.toHaveBeenCalled();
});

it("bloqueia motivo vazio e preserva o texto após solicitar cancelamento", () => {
	const confirm = vi.fn();
	const close = vi.fn();
	const { rerender } = render(<RaffleCancellationDialog pending={false} onClose={close} onConfirm={confirm} />);
	const field = screen.getByRole("textbox", { name: "Motivo público do cancelamento" });
	fireEvent.change(field, { target: { value: "   " } });
	expect(screen.getByRole("button", { name: "Confirmar cancelamento" })).toBeDisabled();
	fireEvent.change(field, { target: { value: "Evento adiado" } });
	fireEvent.click(screen.getByRole("button", { name: "Confirmar cancelamento" }));
	expect(confirm).toHaveBeenCalledWith("Evento adiado");
	rerender(<RaffleCancellationDialog pending onClose={close} onConfirm={confirm} />);
	expect(field).toBeDisabled();
	expect(screen.getByRole("button", { name: "Cancelando..." })).toBeDisabled();
	expect(screen.getByRole("button", { name: "Manter sorteio" })).toBeDisabled();
	fireEvent.keyDown(screen.getByRole("dialog"), { key: "Escape" });
	expect(close).not.toHaveBeenCalled();
	rerender(<RaffleCancellationDialog pending={false} onClose={close} onConfirm={confirm} />);
	expect(field).toHaveValue("Evento adiado");
});
