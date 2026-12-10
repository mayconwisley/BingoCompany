import { BrowserQRCodeReader, type IScannerControls } from "@zxing/browser";
import { useEffect, useRef, useState } from "react";
import { FeedbackMessage } from "./FeedbackMessage";

type Props = {
	onRead: (value: string) => void;
	accepts: (value: string) => boolean;
	label: string;
	invalidMessage: string;
	disabled?: boolean;
};
export function QrCodeScanner({ onRead, accepts, label, invalidMessage, disabled = false }: Props) {
	const video = useRef<HTMLVideoElement>(null);
	const callbacks = useRef({ onRead, accepts, invalidMessage });
	const [open, setOpen] = useState(false);
	const [error, setError] = useState("");
	useEffect(() => {
		callbacks.current = { onRead, accepts, invalidMessage };
	}, [onRead, accepts, invalidMessage]);
	useEffect(() => {
		if (!open || disabled || !video.current) return;
		let cancelled = false;
		let detected = false;
		let controls: IScannerControls | undefined;
		void new BrowserQRCodeReader()
			.decodeFromVideoDevice(undefined, video.current, (result) => {
				if (!result || cancelled || detected) return;
				const raw = result.getText();
				if (!callbacks.current.accepts(raw)) {
					setError(callbacks.current.invalidMessage);
					return;
				}
				detected = true;
				controls?.stop();
				setOpen(false);
				callbacks.current.onRead(raw);
			})
			.then((value) => {
				controls = value;
				if (cancelled || detected) value.stop();
			})
			.catch(() => {
				if (!cancelled) setError("Não foi possível acessar a câmera. Verifique a permissão do navegador.");
			});
		return () => {
			cancelled = true;
			controls?.stop();
		};
	}, [open, disabled]);
	return (
		<section className="qrscanner">
			<button
				type="button"
				disabled={disabled}
				onClick={() => {
					setError("");
					setOpen((value) => !value);
				}}
			>
				{open ? "Fechar câmera" : label}
			</button>
			{open && !disabled && <video ref={video} muted playsInline aria-label="Câmera para leitura de QR Code" />}
			<FeedbackMessage error={error} onClose={() => setError("")} />
		</section>
	);
}
