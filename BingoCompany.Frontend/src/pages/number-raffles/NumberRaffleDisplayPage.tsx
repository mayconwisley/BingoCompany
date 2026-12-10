import { Link, useParams } from "react-router-dom";
import { RaffleQrCode, raffleStatusLabel, useRaffle } from "../../features/number-raffles";
import { PageState } from "../../shared/ui/PageState";
import { ThemeToggle } from "../../shared/ui/ThemeToggle";
import "../../shared/ui/eventDisplay.css";
import "./raffleDisplay.css";

export function NumberRaffleDisplayPage() {
	const { publicCode = "" } = useParams();
	const raffle = useRaffle(publicCode);
	const current = raffle.data;
	const last = current?.extractions.at(-1);
	const revealed = Boolean(last?.revealedAt && last.winnerName);
	const isCancelled = current?.status === "Cancelled";
	const registrationOpen = current?.status === "RegistrationOpen";
	const prize = current?.prizeDetails.find((item) => item.position === (last?.position ?? 1));
	const image = last?.prizeImageDataUrl ?? prize?.imageDataUrl;
	const prizeName = last?.prize ?? prize?.name;
	return (
		<main className="display raffle-display">
			<ThemeToggle className="display-theme-toggle" />
			<header className="raffle-display-header">
				<p className="eyebrow">{current?.name ?? "Sorteio de números"}</p>
				{current && <span className="badge">{raffleStatusLabel[current.status]}</span>}
			</header>
			<PageState loading={raffle.loading} error={raffle.error} onRetry={raffle.reload} />
			{current && (
				<>
					{isCancelled ? (
						<section className="winnerpresentation raffle-display-ended">
							<p>EVENTO ENCERRADO</p>
							<h1>Sorteio cancelado</h1>
							<p>Consulte o histórico na auditoria pública.</p>
						</section>
					) : last ? (
						<section
							className={revealed ? "winnerpresentation raffle-display-winner" : "winnerpresentation raffle-display-pending"}
							aria-live="polite"
							aria-atomic="true"
							key={last.id + String(revealed)}
						>
							<p className="raffle-display-announcement">{revealed ? "🎉 GANHADOR(A) 🎉" : "TEMOS UM NÚMERO PREMIADO"}</p>
							{revealed ? <h1>{last.winnerName}</h1> : <h1>Quem será o ganhador?</h1>}
							<p className="winnerprize">{prizeName}</p>
							<div className="raffle-display-winning-details">
								{image && <img className="display-prize-image" src={image} alt={`Prêmio: ${prizeName}`} />}
								<div>
									<p className="winning-stone-label">NÚMERO PREMIADO</p>
									<strong className="winning-stone raffle-display-number">{last.number}</strong>
								</div>
							</div>
							<p className="raffle-display-hint">
								{!revealed
									? "O nome será revelado pelo operador."
									: current.status === "Finished"
										? "Sorteio concluído. Parabéns aos ganhadores!"
										: "Aguardando o operador continuar o sorteio."}
							</p>
						</section>
					) : (
						<section className="display-draw-layout raffle-display-opening">
							<div className={image ? "display-prize" : "display-prize display-prize--without-image"}>
								<p className="display-prize-label">Primeiro prêmio em disputa</p>
								<h1>{prizeName}</h1>
								{image && (
									<img
										className="display-prize-image display-prize-image--active"
										src={image}
										alt={`Prêmio em disputa: ${prizeName}`}
									/>
								)}
								<p className="raffle-display-hint">
									{current.prizes.length} {current.prizes.length === 1 ? "prêmio" : "prêmios"} neste evento
								</p>
							</div>
							{registrationOpen ? (
								<section className="raffle-display-registration" aria-label="Participe do sorteio">
									<p className="eyebrow">PARTICIPE DO SORTEIO</p>
									<h2>Seu número pode ser o próximo!</h2>
									<RaffleQrCode publicCode={publicCode} />
									{current.numbersPerParticipant > 1 && (
										<p>Receba seus {current.numbersPerParticipant} números pelo QR Code.</p>
									)}
								</section>
							) : (
								<section className="drawsuspense raffle-display-ready">
									<p>{current.status === "Closed" ? "TUDO PRONTO" : "O SORTEIO VAI COMEÇAR"}</p>
									<strong>?</strong>
									<p>Aguardando a primeira extração</p>
								</section>
							)}
						</section>
					)}
					<section className="raffle-display-bottom" aria-label="Andamento do sorteio">
						<div className="stages raffle-display-stages" aria-label="Ordem dos prêmios">
							{current.prizes.map((name, index) => {
								const extraction = current.extractions.find((item) => item.position === index + 1);
								return (
									<span
										className={
											extraction?.revealedAt ? "completed" : (last?.position ?? 1) === index + 1 ? "active" : ""
										}
										key={`${index}-${name}`}
									>
										{index + 1}. {name}
									</span>
								);
							})}
						</div>
						{current.extractions.length > 0 && (
							<ol className="raffle-display-history" aria-label="Números premiados">
								{current.extractions.map((item) => (
									<li key={item.id}>
										<strong>{item.number}</strong>
										<span>{item.prize}</span>
									</li>
								))}
							</ol>
						)}
					</section>
					<footer className="raffle-display-footer">
						<span>
							{current.participantCount} {current.participantCount === 1 ? "participante" : "participantes"} ·{" "}
							{current.assignedCount} {current.assignedCount === 1 ? "número ativo" : "números ativos"}
						</span>
						<span>Auditoria {current.sequenceHash?.slice(0, 16) ?? "aguardando fechamento"}</span>
						<Link to={`/sorteios/${publicCode}/auditoria`}>Auditoria pública</Link>
					</footer>
				</>
			)}
		</main>
	);
}
