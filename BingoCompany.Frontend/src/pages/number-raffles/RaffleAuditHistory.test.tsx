import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { RaffleAuditHistory } from "./RaffleAuditHistory";

const entry = { id: "1", action: "Created", details: "Detalhes completos", occurredAt: "2026-12-08T12:00:00Z" };

describe("RaffleAuditHistory", () => {
	it("exibe os detalhes e permite atualizar o histórico", () => {
		const onRefresh = vi.fn();
		render(<RaffleAuditHistory entries={[entry]} loading={false} page={1} onRefresh={onRefresh} onPageChange={vi.fn()} />);
		expect(screen.getByText("Sorteio criado")).toBeInTheDocument();
		expect(screen.getByText(entry.details)).toBeInTheDocument();
		expect(screen.getByText("08/12/2026").closest("time")).toHaveAttribute("dateTime", entry.occurredAt);
		fireEvent.click(screen.getByRole("button", { name: "Atualizar histórico" }));
		expect(onRefresh).toHaveBeenCalledOnce();
		expect(screen.getByRole("button", { name: "Página anterior" })).toBeDisabled();
		expect(screen.getByRole("button", { name: "Próxima página" })).toBeDisabled();
	});
	it("navega por páginas completas", () => {
		const onPageChange = vi.fn();
		const entries = Array.from({ length: 50 }, (_, index) => ({ ...entry, id: String(index) }));
		render(<RaffleAuditHistory entries={entries} loading={false} page={2} onRefresh={vi.fn()} onPageChange={onPageChange} />);
		fireEvent.click(screen.getByRole("button", { name: "Página anterior" }));
		fireEvent.click(screen.getByRole("button", { name: "Próxima página" }));
		expect(onPageChange.mock.calls).toEqual([[1], [3]]);
	});
	it("informa estado vazio e bloqueia atualização durante carregamento", () => {
		const props = { entries: [], page: 1, onRefresh: vi.fn(), onPageChange: vi.fn() };
		const { rerender } = render(<RaffleAuditHistory {...props} loading={false} />);
		expect(screen.getByRole("status")).toHaveTextContent("Nenhuma ação registrada");
		rerender(<RaffleAuditHistory {...props} loading />);
		expect(screen.queryByText(/Nenhuma ação/)).not.toBeInTheDocument();
		expect(screen.getByRole("button", { name: "Atualizando histórico…" })).toBeDisabled();
	});
});
