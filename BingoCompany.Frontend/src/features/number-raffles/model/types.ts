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
export type RafflePrizeDefinition = { position: number; name: string; imageDataUrl: string | null };
export type RafflePrizeDraft = { key: string; name: string; imageDataUrl: string | null };
export type RaffleSettings = {
	name: string;
	numbersPerParticipant: number;
	allowRepeatWinners: boolean;
	prizeDetails: RafflePrizeDefinition[];
};
export type RaffleDraft = RaffleSettings & { minimum: number; maximum: number; prizes: string[] };
export type RaffleConfiguration = {
	name: string;
	numbersPerParticipant: number;
	allowRepeatWinners: boolean;
	prizes: RafflePrizeDefinition[];
	expectedRevision: number;
};
export type PrintedNumberRequest = { requestId: string; participantName: string; quantity: number; participantId?: string };
export type RaffleIssuedTicket = {
	ticketId: string;
	printedCode?: string | null;
	participantId: string;
	participantName: string;
	number: number;
	isPrinted: boolean;
	assignedAt: string;
};
export type RaffleExtraction = {
	id: string;
	position: number;
	number: number;
	prize: string;
	prizeImageDataUrl?: string | null;
	drawnAt: string;
	revealedAt: string | null;
	winnerName: string | null;
};
export type RaffleView = Omit<RaffleSummary, "createdAt"> & {
	prizes: string[];
	prizeDetails: RafflePrizeDefinition[];
	numbersPerParticipant: number;
	allowRepeatWinners: boolean;
	participantCount: number;
	revision: number;
	assignedCount: number;
	closedAt: string | null;
	snapshotPayload: string | null;
	snapshotHash: string | null;
	sequenceHash: string | null;
	extractions: RaffleExtraction[];
	verificationPayload: string | null;
};
export type MyRaffleNumber = {
	publicCode: string;
	raffleName: string;
	number: number;
	numbers?: number[];
	assignedAt: string;
	status: RaffleStatus;
};
export type RaffleAuditEntry = { id: string; action: string; details: string; occurredAt: string };
export type RaffleAction = "begin" | "close" | "start" | "draw" | "reveal" | "cancel";
export const raffleStatusLabel: Record<RaffleStatus, string> = {
	RegistrationOpen: "Distribuição aberta",
	Closed: "Inscrições encerradas",
	Drawing: "Sorteio em andamento",
	Finished: "Finalizado",
	Cancelled: "Cancelado"
};

export type PrintedRaffleNumber = {
	id: string;
	code: string;
	number: number;
	qrCodeValue: string;
	generatedAt: string;
	registeredAt: string | null;
	participantId: string | null;
	participantName: string | null;
};
export type RegisterPrintedNumber = { reference: string; participantName: string; participantId?: string };
