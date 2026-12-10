import { QrCodeScanner } from "../../../shared/ui/QrCodeScanner";
type Props = { onCardCodeRead: (cardCode: string) => void; disabled?: boolean };
export function QrCardScanner({ onCardCodeRead, disabled = false }: Props) {
	return (
		<QrCodeScanner
			label="Ler QR Code da cartela"
			disabled={disabled}
			accepts={(value) => {
				const parts = value.split(":");
				return parts.length === 4 && parts[0] === "BINGO" && !!parts[2];
			}}
			invalidMessage="Este QR Code não pertence a uma cartela do Bingo Company."
			onRead={(value) => onCardCodeRead(value.split(":")[2])}
		/>
	);
}
