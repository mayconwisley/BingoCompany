import { useCallback } from "react";
import { Link, useParams } from "react-router-dom";
import { raffleApi, RaffleBoard, useRaffle } from "../../features/number-raffles";
import { useSession } from "../../shared/auth/SessionContext";
import { useAsyncResource } from "../../shared/hooks/useAsyncResource";
import { useAsyncAction } from "../../shared/hooks/useAsyncAction";
import { AppShell } from "../../shared/ui/AppShell";
import { PageState } from "../../shared/ui/PageState";
import { FeedbackMessage } from "../../shared/ui/FeedbackMessage";

export function NumberRafflePage() {
	const { publicCode = "" } = useParams();
	const { session } = useSession();
	const raffle = useRaffle(publicCode);
	const participant = session?.accountType === "participant";
	const mine = useAsyncResource(
		useCallback(() => (participant ? raffleApi.ticket(publicCode) : Promise.resolve(null)), [participant, publicCode])
	);
	const action = useAsyncAction();
	const join = async () => {
		const result = await action.execute(() => raffleApi.join(publicCode));
		if (result) mine.setData(result);
		await raffle.reload();
	};
	return (
		<AppShell>
			<main className="join raffle-layout">
				<PageState loading={raffle.loading} error={raffle.error} onRetry={raffle.reload} />
				{raffle.data && (
					<>
						<section className="panel">
							<h2>{raffle.data.numbersPerParticipant === 1 ? "Seu número" : "Seus números"}</h2>
							{participant ? (
								<>
									<PageState loading={mine.loading} error={mine.error} onRetry={mine.reload} />
									{mine.data ? (
										<div aria-live="polite">
											{(mine.data.numbers ?? [mine.data.number]).length === 1 ? (
												<strong className="raffle-number">{mine.data.number}</strong>
											) : (
												<ul className="raffle-number-list" aria-label="Seus números">
													{(mine.data.numbers ?? [mine.data.number]).map((number) => (
														<li key={number}>{number}</li>
													))}
												</ul>
											)}
											<p>Seus números estão guardados na sua conta. Acesse “Meus números” quando precisar.</p>
										</div>
									) : (
										<button
											className="primary"
											disabled={
												action.isPending ||
												mine.loading ||
												!!mine.error ||
												raffle.data.status !== "RegistrationOpen"
											}
											onClick={() => {
												void join();
											}}
										>
											{raffle.data.numbersPerParticipant === 1
												? "Receber meu número"
												: `Receber meus ${raffle.data.numbersPerParticipant} números`}
										</button>
									)}
								</>
							) : (
								<p>
									<Link to={`/minhas-cartelas?returnTo=${encodeURIComponent(`/sorteios/${publicCode}`)}`}>
										Entre ou crie uma conta de participante
									</Link>{" "}
									para receber e guardar seu número.
								</p>
							)}
							<FeedbackMessage error={action.error} />
							{mine.data &&
								raffle.data.status === "RegistrationOpen" &&
								(mine.data.numbers ?? [mine.data.number]).length < raffle.data.numbersPerParticipant && (
									<button
										disabled={action.isPending}
										onClick={() => {
											void join();
										}}
									>
										Completar meu lote de números
									</button>
								)}
							<Link to="/meus-numeros">Meus números</Link>
						</section>
						<RaffleBoard raffle={raffle.data} />
						<Link to={`/sorteios/${publicCode}/auditoria`}>Consultar auditoria</Link>
					</>
				)}
			</main>
		</AppShell>
	);
}
