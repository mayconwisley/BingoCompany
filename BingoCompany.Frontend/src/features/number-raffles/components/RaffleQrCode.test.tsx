import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import QRCode from "qrcode";
import { RaffleQrCode } from "./RaffleQrCode";
vi.mock("qrcode", () => ({ default: { toDataURL: vi.fn().mockResolvedValue("data:image/png;base64,cXI=") } }));
describe("RaffleQrCode", () => {
	it("gera o QR Code para o endereço público do sorteio", async () => {
		render(<RaffleQrCode publicCode="CODE" />);
		expect(await screen.findByRole("img", { name: "QR Code para receber seu número no sorteio" })).toBeInTheDocument();
		const link = screen.getByRole("link");
		expect(link).toHaveAttribute("href", expect.stringContaining("/sorteios/CODE"));
		expect(QRCode.toDataURL).toHaveBeenCalledWith(link.getAttribute("href"), { width: 240, margin: 1 });
	});
});
