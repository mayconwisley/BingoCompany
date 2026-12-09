import { useEffect, useState } from "react";
import QRCode from "qrcode";

type Props = { publicCode: string };
export function RaffleQrCode({ publicCode }: Props) {
	const [image, setImage] = useState("");
	const [error, setError] = useState(false);
	const base = import.meta.env.BASE_URL.replace(/\/$/, "");
	const url = new URL(`${base}/sorteios/${encodeURIComponent(publicCode)}`, window.location.origin).toString();
	useEffect(() => {
		let active = true;
		void QRCode.toDataURL(url, { width: 240, margin: 1 })
			.then((value) => {
				if (active) setImage(value);
			})
			.catch(() => {
				if (active) setError(true);
			});
		return () => {
			active = false;
		};
	}, [url]);
	return (
		<figure>
			{image && <img src={image} alt="QR Code para receber seu número no sorteio" />}
			<figcaption>Leia o QR Code para receber seu número.</figcaption>
			<a href={url}>{url}</a>
			{error && <p role="alert">Não foi possível gerar o QR Code. Compartilhe o link acima.</p>}
		</figure>
	);
}
