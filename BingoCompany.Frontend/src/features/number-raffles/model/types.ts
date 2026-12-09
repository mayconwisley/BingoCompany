export type RaffleStatus = "RegistrationOpen" | "Closed" | "Drawing" | "Finished" | "Cancelled";
export type RaffleSummary = {
	id: string;
	name: string;
	publicCode: string;
	minimum: number;
	maximum: number;
	status: RaffleStatus;
	createdAt: string;
};
export type RaffleDraft = { name: string; minimum: number; maximum: number; prizes: string[] };
export type RaffleExtraction = {
	id: string;
	position: number;
	number: number;
	prize: string;
	drawnAt: string;
	revealedAt: string | null;
	winnerName: string | null;
};
export type RaffleView = Omit<RaffleSummary, "createdAt"> & {
	prizes: string[];
	assignedCount: number;
	closedAt: string | null;
	snapshotPayload: string | null;
	snapshotHash: string | null;
	sequenceHash: string | null;
	extractions: RaffleExtraction[];
	verificationPayload: string | null;
};
export type MyRaffleNumber = { publicCode: string; raffleName: string; number: number; assignedAt: string; status: RaffleStatus };
export type RaffleAuditEntry = { id: string; action: string; details: string; occurredAt: string };
export type RaffleAction = "close" | "start" | "draw" | "reveal" | "cancel";
export const raffleStatusLabel: Record<RaffleStatus, string> = {
	RegistrationOpen: "Distribuição aberta",
	Closed: "Inscrições encerradas",
	Drawing: "Sorteio em andamento",
	Finished: "Finalizado",
	Cancelled: "Cancelado"
};
