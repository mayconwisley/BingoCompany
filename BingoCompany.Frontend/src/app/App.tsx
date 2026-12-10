import { lazy, Suspense } from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import { ProtectedRoute } from "../shared/ui/ProtectedRoute";
import { RouteLoadingState } from "../shared/ui/RouteLoadingState";
import { useSession } from "../shared/auth/SessionContext";

const AdminPage = lazy(() => import("../pages/admin/AdminPage").then(({ AdminPage: page }) => ({ default: page })));
const AuditPage = lazy(() => import("../pages/audit/AuditPage").then(({ AuditPage: page }) => ({ default: page })));
const AuthenticationPage = lazy(() =>
	import("../pages/authentication/AuthenticationPage").then(({ AuthenticationPage: page }) => ({ default: page }))
);
const CardPage = lazy(() => import("../pages/card/CardPage").then(({ CardPage: page }) => ({ default: page })));
const ActiveCardsPage = lazy(() => import("../pages/card/ActiveCardsPage").then(({ ActiveCardsPage: page }) => ({ default: page })));
const DisplayPage = lazy(() => import("../pages/display/DisplayPage").then(({ DisplayPage: page }) => ({ default: page })));
const EventSetupPage = lazy(() => import("../pages/event-setup/EventSetupPage").then(({ EventSetupPage: page }) => ({ default: page })));
const HelpPage = lazy(() => import("../pages/help/HelpPage").then(({ HelpPage: page }) => ({ default: page })));
const HomePage = lazy(() => import("../pages/home/HomePage").then(({ HomePage: page }) => ({ default: page })));
const JoinPage = lazy(() => import("../pages/join/JoinPage").then(({ JoinPage: page }) => ({ default: page })));
const MyCardsPage = lazy(() => import("../pages/my-cards/MyCardsPage").then(({ MyCardsPage: page }) => ({ default: page })));
const OperatorPage = lazy(() => import("../pages/operator/OperatorPage").then(({ OperatorPage: page }) => ({ default: page })));
const PrintCardsPage = lazy(() => import("../pages/print-cards/PrintCardsPage").then(({ PrintCardsPage: page }) => ({ default: page })));
const PrintedWinnerValidationPage = lazy(() =>
	import("../pages/printed-winner-validation/PrintedWinnerValidationPage").then(({ PrintedWinnerValidationPage: page }) => ({
		default: page
	}))
);
const RegistrationSharePage = lazy(() =>
	import("../pages/registration-share/RegistrationSharePage").then(({ RegistrationSharePage: page }) => ({ default: page }))
);

const NumberRafflesPage = lazy(() => import("../pages/number-raffles/NumberRafflesPage").then((m) => ({ default: m.NumberRafflesPage })));
const NumberRaffleLiveOperatorPage = lazy(() =>
	import("../pages/number-raffles/NumberRaffleLiveOperatorPage").then((m) => ({ default: m.NumberRaffleLiveOperatorPage }))
);
const NumberRaffleOperatorPage = lazy(() =>
	import("../pages/number-raffles/NumberRaffleOperatorPage").then((m) => ({ default: m.NumberRaffleOperatorPage }))
);
const NumberRafflePage = lazy(() => import("../pages/number-raffles/NumberRafflePage").then((m) => ({ default: m.NumberRafflePage })));
const NumberRaffleDisplayPage = lazy(() =>
	import("../pages/number-raffles/NumberRaffleDisplayPage").then((m) => ({ default: m.NumberRaffleDisplayPage }))
);
const NumberRaffleAuditPage = lazy(() =>
	import("../pages/number-raffles/NumberRaffleAuditPage").then((m) => ({ default: m.NumberRaffleAuditPage }))
);
const MyNumbersPage = lazy(() => import("../pages/number-raffles/MyNumbersPage").then((m) => ({ default: m.MyNumbersPage })));

const PrintRaffleNumbersPage = lazy(() =>
	import("../pages/number-raffles/PrintRaffleNumbersPage").then((m) => ({ default: m.PrintRaffleNumbersPage }))
);

export function App() {
	const { isLoading } = useSession();
	if (isLoading) return <RouteLoadingState />;

	return (
		<Suspense fallback={<RouteLoadingState />}>
			<Routes>
				<Route path="/" element={<HomePage />} />
				<Route path="/ajuda" element={<HelpPage />} />
				<Route path="/entrar" element={<AuthenticationPage mode="login" />} />
				<Route path="/cadastro" element={<AuthenticationPage mode="register" />} />
				<Route
					path="/admin"
					element={
						<ProtectedRoute>
							<AdminPage />
						</ProtectedRoute>
					}
				/>
				<Route
					path="/admin/eventos/:eventId"
					element={
						<ProtectedRoute>
							<EventSetupPage />
						</ProtectedRoute>
					}
				/>
				<Route
					path="/admin/eventos/:eventId/impressao"
					element={
						<ProtectedRoute>
							<PrintCardsPage />
						</ProtectedRoute>
					}
				/>
				<Route path="/inscricao/:publicCode" element={<RegistrationSharePage />} />
				<Route path="/participar/:publicCode" element={<JoinPage />} />
				<Route path="/minhas-cartelas" element={<MyCardsPage />} />
				<Route path="/cartela/:eventId/:cardCode" element={<CardPage />} />
				<Route path="/cartelas/:eventId" element={<ActiveCardsPage />} />
				<Route
					path="/operacao/:eventId/:roundId"
					element={
						<ProtectedRoute>
							<OperatorPage />
						</ProtectedRoute>
					}
				/>
				<Route
					path="/operacao/:eventId/:roundId/conferir-cartelas"
					element={
						<ProtectedRoute>
							<PrintedWinnerValidationPage />
						</ProtectedRoute>
					}
				/>
				<Route path="/display/:publicCode" element={<DisplayPage />} />
				<Route path="/auditoria/:publicCode" element={<AuditPage />} />

				<Route
					path="/admin/sorteios"
					element={
						<ProtectedRoute>
							<NumberRafflesPage />
						</ProtectedRoute>
					}
				/>
				<Route
					path="/admin/sorteios/:publicCode"
					element={
						<ProtectedRoute>
							<NumberRaffleOperatorPage />
						</ProtectedRoute>
					}
				/>
				<Route
					path="/admin/sorteios/:publicCode/impressao"
					element={
						<ProtectedRoute>
							<PrintRaffleNumbersPage />
						</ProtectedRoute>
					}
				/>
				<Route
					path="/admin/sorteios/:publicCode/operador"
					element={
						<ProtectedRoute>
							<NumberRaffleLiveOperatorPage />
						</ProtectedRoute>
					}
				/>

				<Route path="/sorteios/:publicCode" element={<NumberRafflePage />} />
				<Route path="/sorteios/:publicCode/telao" element={<NumberRaffleDisplayPage />} />
				<Route path="/sorteios/:publicCode/auditoria" element={<NumberRaffleAuditPage />} />
				<Route path="/meus-numeros" element={<MyNumbersPage />} />
				<Route path="*" element={<Navigate to="/" replace />} />
			</Routes>
		</Suspense>
	);
}
