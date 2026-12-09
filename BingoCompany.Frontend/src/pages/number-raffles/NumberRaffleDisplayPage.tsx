import { Link, useParams } from "react-router-dom";
import { RaffleBoard, RaffleQrCode, useRaffle } from "../../features/number-raffles";
import { PageState } from "../../shared/ui/PageState";

export function NumberRaffleDisplayPage() {
	const { publicCode = "" } = useParams();
	const raffle = useRaffle(publicCode);
	return (
		<main className="raffle-layout">
			<PageState loading={raffle.loading} error={raffle.error} onRetry={raffle.reload} />
			{raffle.data && (
				<>
					<RaffleBoard raffle={raffle.data} />
					{raffle.data.status === "RegistrationOpen" && <RaffleQrCode publicCode={publicCode} />}
					<Link to={`/sorteios/${publicCode}/auditoria`}>Auditoria pública</Link>
				</>
			)}
		</main>
	);
}
