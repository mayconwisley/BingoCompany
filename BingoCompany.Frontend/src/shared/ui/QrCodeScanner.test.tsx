import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { QrCodeScanner } from "./QrCodeScanner";
const scanner = vi.hoisted(() => ({ decode: vi.fn(), stop: vi.fn() }));
vi.mock("@zxing/browser", () => ({
	BrowserQRCodeReader: class {
		decodeFromVideoDevice = scanner.decode;
	}
}));
describe("QrCodeScanner", () => {
	it("valida a leitura, entrega uma vez e encerra a câmera", async () => {
		let read: ((value: { getText: () => string }) => void) | undefined;
		scanner.decode.mockImplementation((_device: unknown, _video: unknown, callback: (value: { getText: () => string }) => void) => {
			read = callback;
			return Promise.resolve({ stop: scanner.stop });
		});
		const onRead = vi.fn();
		render(
			<QrCodeScanner
				onRead={onRead}
				accepts={(value) => value.startsWith("RAFFLE:")}
				label="Ler número"
				invalidMessage="Código inválido"
			/>
		);
		fireEvent.click(screen.getByRole("button", { name: "Ler número" }));
		await waitFor(() => expect(scanner.decode).toHaveBeenCalled());
		act(() => read?.({ getText: () => "INVALID" }));
		expect(screen.getByText("Código inválido")).toBeInTheDocument();
		expect(onRead).not.toHaveBeenCalled();
		act(() => {
			read?.({ getText: () => "RAFFLE:TEST" });
			read?.({ getText: () => "RAFFLE:TEST" });
		});
		expect(onRead).toHaveBeenCalledExactlyOnceWith("RAFFLE:TEST");
		expect(scanner.stop).toHaveBeenCalled();
		expect(screen.queryByLabelText("Câmera para leitura de QR Code")).not.toBeInTheDocument();
	});
	it("encerra a captura mesmo quando a câmera abre após desmontar o componente", async () => {
		let resolve: ((controls: { stop: () => void }) => void) | undefined;
		scanner.decode.mockImplementation(
			() =>
				new Promise<{ stop: () => void }>((callback) => {
					resolve = callback;
				})
		);
		const { unmount } = render(<QrCodeScanner onRead={vi.fn()} accepts={() => true} label="Ler número" invalidMessage="Inválido" />);
		fireEvent.click(screen.getByRole("button", { name: "Ler número" }));
		unmount();
		const stop = vi.fn();
		await act(async () => resolve?.({ stop }));
		expect(stop).toHaveBeenCalled();
	});
});
