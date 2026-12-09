import { useCallback, useMemo, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { authApi, bingoApi } from "../../features/bingo";
import { getErrorMessage } from "../../shared/api/getErrorMessage";
import { saveSession } from "../../shared/auth/session";
import { useSession } from "../../shared/auth/SessionContext";
import { useAsyncResource } from "../../shared/hooks/useAsyncResource";
import { AppShell } from "../../shared/ui/AppShell";
import { FeedbackMessage } from "../../shared/ui/FeedbackMessage";
import { PageState } from "../../shared/ui/PageState";

const CardsPerPage = 5;

const cardStatusLabel = (card: {
	status: string;
	hasParticipatedInRound: boolean;
	isEligibleForNextRound: boolean;
	eventStatus: string;
}) => {
	if (card.status === "Cancelled") return "Cancelada";
	if (card.status === "Assigned") return "Adquirida — ative antes da rodada";
	if (card.hasParticipatedInRound && card.isEligibleForNextRound) return "Usada anteriormente — apta para a próxima rodada";
	if (card.hasParticipatedInRound) return "Usada";
	if (card.isEligibleForNextRound) return "Ativada — apta para a próxima rodada";
	return card.eventStatus === "Finished" ? "Ativada — evento encerrado" : "Ativada";
};

export function MyCardsPage() {
	const { session } = useSession();
	const navigate = useNavigate();
	const [searchParams] = useSearchParams();
	const returnTo = searchParams.get("returnTo");
	const isNumberRaffleAccess = returnTo === "/meus-numeros" || returnTo?.startsWith("/sorteios/") === true;
	const [isRegistering, setIsRegistering] = useState(false);
	const [name, setName] = useState("");
	const [email, setEmail] = useState("");
	const [password, setPassword] = useState("");
	const [isPasswordVisible, setIsPasswordVisible] = useState(false);
	const [error, setError] = useState("");
	const [isSubmitting, setIsSubmitting] = useState(false);
	const [activatingCode, setActivatingCode] = useState("");
	const [page, setPage] = useState(1);
	const cards = useAsyncResource(
		useCallback(
			() =>
				session?.accountType === "participant"
					? bingoApi.getMyCards(page, CardsPerPage)
					: Promise.resolve({
							activeCards: [],
							history: { items: [], page: 1, pageSize: CardsPerPage, totalItems: 0, totalPages: 0 }
						}),
			[page, session?.accountType]
		)
	);
	const activeCards = useMemo(() => cards.data?.activeCards ?? [], [cards.data]);
	const activeCardsByEvent = useMemo(() => {
		const groups = new Map<string, typeof activeCards>();
		for (const card of activeCards) groups.set(card.eventId, [...(groups.get(card.eventId) ?? []), card]);
		return [...groups.values()];
	}, [activeCards]);
	const historyCards = cards.data?.history.items ?? [];
	const totalPages = Math.max(1, cards.data?.history.totalPages ?? 1);

	const authenticate = async () => {
		try {
			setError("");
			setIsSubmitting(true);
			const account = isRegistering
				? await authApi.participantRegister(name, email, password)
				: await authApi.participantLogin(email, password);
			saveSession({ name: account.name, companyName: "", accountType: "participant" });
			navigate(returnTo?.startsWith("/") ? returnTo : "/minhas-cartelas", { replace: true });
		} catch (exception) {
			setError(getErrorMessage(exception, "Não foi possível acessar sua conta de participante."));
		} finally {
			setIsSubmitting(false);
		}
	};
	const activateCard = async (eventPublicCode: string, cardCode: string) => {
		try {
			setError("");
			setActivatingCode(cardCode);
			await bingoApi.activateDigitalCard(eventPublicCode, cardCode);
			await cards.reload();
		} catch (exception) {
			setError(getErrorMessage(exception, "Não foi possível ativar esta cartela."));
		} finally {
			setActivatingCode("");
		}
	};

	if (session?.accountType !== "participant") {
		return (
			<AppShell showAdministration={false}>
				<main className="join auth-page">
					<header className="pagehead">
						<div>
							<p className="eyebrow">Participante</p>
							<h1>{isNumberRaffleAccess ? "Conta de participante" : "Minhas cartelas"}</h1>
							<p className="subtitle">
								{isNumberRaffleAccess
									? "Entre ou crie sua conta para receber e recuperar seu número no sorteio."
									: "Entre para recuperar as cartelas adquiridas em cada evento."}
							</p>
						</div>
					</header>
					<section className="panel">
						{isRegistering && (
							<label>
								Seu nome
								<input aria-label="Seu nome" value={name} onChange={(event) => setName(event.target.value)} />
							</label>
						)}
						<label>
							E-mail
							<input aria-label="E-mail" type="email" value={email} onChange={(event) => setEmail(event.target.value)} />
						</label>
						<label>
							Senha
							<span className="password-field">
								<input
									aria-label="Senha"
									type={isPasswordVisible ? "text" : "password"}
									minLength={12}
									maxLength={128}
									value={password}
									onChange={(event) => setPassword(event.target.value)}
								/>
								<button
									aria-label={isPasswordVisible ? "Ocultar senha" : "Mostrar senha"}
									className="password-visibility-toggle"
									onClick={() => setIsPasswordVisible((isVisible) => !isVisible)}
									type="button"
								>
									👁
								</button>
							</span>
						</label>
						<button
							className="primary"
							disabled={isSubmitting || !email.trim() || password.length < 12 || (isRegistering && !name.trim())}
							onClick={authenticate}
						>
							{isSubmitting ? "Aguarde..." : isRegistering ? "Criar conta" : "Entrar"}
						</button>
						<button type="button" className="button" onClick={() => setIsRegistering((value) => !value)}>
							{isRegistering ? "Já tenho uma conta" : "Criar conta de participante"}
						</button>
						<FeedbackMessage error={error} onClose={() => setError("")} />
					</section>
				</main>
			</AppShell>
		);
	}

	return (
		<AppShell showAdministration={false}>
			<main className="join my-cards-page">
				<header className="pagehead">
					<div>
						<p className="eyebrow">Participante</p>
						<h1>Minhas cartelas</h1>
						<p className="subtitle">Consulte códigos, situação e histórico das suas cartelas.</p>
					</div>
				</header>
				<PageState loading={cards.loading} error={cards.error} onRetry={cards.reload} />
				{cards.data && (
					<>
						<section className="panel active-cards-panel" aria-labelledby="active-cards-title">
							<p className="eyebrow">Prontas para jogar</p>
							<h2 id="active-cards-title">Cartelas ativas</h2>
							{activeCards.length === 0 ? (
								<p>Nenhuma cartela ativa no momento.</p>
							) : (
								activeCardsByEvent.map((eventCards) => (
									<section className="active-event-group" key={eventCards[0].eventId}>
										<div className="active-event-group-header">
											<h3>{eventCards[0].eventName}</h3>
											<Link className="button" to={`/cartelas/${eventCards[0].eventId}`}>
												Abrir todas as cartelas
											</Link>
										</div>
										<div className="active-cards-grid">
											{eventCards.map((card) => (
												<article key={`${card.eventId}-${card.publicCode}`}>
													<div className="card-purchase-code">
														<span>{cardStatusLabel(card)}</span>
														<code>{card.publicCode}</code>
														{card.hasParticipatedInRound && <small className="badge">Usada</small>}
														{card.isEligibleForNextRound && (
															<small className="badge">Apta para próxima rodada</small>
														)}
													</div>
													<Link className="button" to={`/cartela/${card.eventId}/${card.publicCode}`}>
														Abrir cartela
													</Link>
												</article>
											))}
										</div>
									</section>
								))
							)}
						</section>
						<section className="panel" aria-labelledby="card-history-title">
							<p className="eyebrow">Acompanhar</p>
							<h2 id="card-history-title">Outras cartelas</h2>
							<div className="card-purchase-list">
								{historyCards.length === 0 ? (
									<p>Nenhuma outra cartela para exibir.</p>
								) : (
									historyCards.map((card) => (
										<article key={`${card.eventId}-${card.publicCode}`}>
											<div className="card-purchase-code">
												<span>
													{card.eventName} · {cardStatusLabel(card)}
												</span>
												<code>{card.publicCode}</code>
												{card.status === "Cancelled" && (
													<small>
														Motivo:{" "}
														{card.invalidationReason ??
															card.eventCancellationReason ??
															"Cartela indisponível para este evento."}
													</small>
												)}
											</div>
											{card.status === "Assigned" ? (
												<button
													className="primary"
													disabled={Boolean(activatingCode)}
													onClick={() => activateCard(card.eventPublicCode, card.publicCode)}
												>
													{activatingCode === card.publicCode ? "Ativando..." : "Ativar cartela"}
												</button>
											) : (
												<span className="badge">Invalidada</span>
											)}
										</article>
									))
								)}
							</div>
							{totalPages > 1 && (
								<nav className="pagination" aria-label="Paginação das cartelas">
									<button type="button" onClick={() => setPage(page - 1)} disabled={page === 1}>
										Página anterior
									</button>
									<span aria-live="polite">
										Página {cards.data.history.page} de {totalPages}
									</span>
									<button type="button" onClick={() => setPage(page + 1)} disabled={page === totalPages}>
										Próxima página
									</button>
								</nav>
							)}
						</section>
						<FeedbackMessage error={error} onClose={() => setError("")} />
					</>
				)}
			</main>
		</AppShell>
	);
}
