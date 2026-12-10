import type {
	PrintedRaffleNumber,
	RaffleIssuedTicket,
	MyRaffleNumber,
	RaffleAuditEntry,
	RaffleStatus,
	RaffleSummary,
	RaffleView
} from "../model/types";

function invalid(): never {
	throw new Error("Resposta inválida do serviço de sorteios.");
}
function isObject(value: unknown): value is Record<string, unknown> {
	return typeof value === "object" && value !== null && !Array.isArray(value);
}
function object(value: unknown): Record<string, unknown> {
	return isObject(value) ? value : invalid();
}
function string(value: unknown): string {
	return typeof value === "string" ? value : invalid();
}
function integer(value: unknown): number {
	return typeof value === "number" && Number.isSafeInteger(value) ? value : invalid();
}
function boolean(value: unknown): boolean {
	return typeof value === "boolean" ? value : invalid();
}
function nullableString(value: unknown): string | null {
	return value === null ? null : string(value);
}
export function array<T>(value: unknown, decode: (item: unknown) => T): T[] {
	return Array.isArray(value) ? value.map(decode) : invalid();
}
function status(value: unknown): RaffleStatus {
	if (value === "RegistrationOpen" || value === "Closed" || value === "Drawing" || value === "Finished" || value === "Cancelled")
		return value;
	return invalid();
}
function base(value: Record<string, unknown>) {
	return {
		id: string(value.id),
		name: string(value.name),
		publicCode: string(value.publicCode),
		minimum: integer(value.minimum),
		maximum: integer(value.maximum),
		status: status(value.status)
	};
}
export function summary(value: unknown): RaffleSummary {
	const v = object(value);
	return { ...base(v), createdAt: string(v.createdAt) };
}
export function view(value: unknown): RaffleView {
	const v = object(value);
	return {
		...base(v),
		prizes: array(v.prizes, string),
		prizeDetails: array(v.prizeDetails, (item) => {
			const p = object(item);
			return { position: integer(p.position), name: string(p.name), imageDataUrl: nullableString(p.imageDataUrl) };
		}),
		numbersPerParticipant: integer(v.numbersPerParticipant),
		allowRepeatWinners: boolean(v.allowRepeatWinners),
		participantCount: integer(v.participantCount),
		revision: integer(v.revision),
		assignedCount: integer(v.assignedCount),
		closedAt: nullableString(v.closedAt),
		snapshotPayload: nullableString(v.snapshotPayload),
		snapshotHash: nullableString(v.snapshotHash),
		sequenceHash: nullableString(v.sequenceHash),
		verificationPayload: nullableString(v.verificationPayload),
		extractions: array(v.extractions, (item) => {
			const e = object(item);
			return {
				id: string(e.id),
				position: integer(e.position),
				number: integer(e.number),
				prize: string(e.prize),
				prizeImageDataUrl: e.prizeImageDataUrl == null ? null : string(e.prizeImageDataUrl),
				drawnAt: string(e.drawnAt),
				revealedAt: nullableString(e.revealedAt),
				winnerName: nullableString(e.winnerName)
			};
		})
	};
}
export function ticket(value: unknown): MyRaffleNumber {
	const v = object(value);
	return {
		publicCode: string(v.publicCode),
		raffleName: string(v.raffleName),
		number: integer(v.number),
		numbers: v.numbers == null ? [integer(v.number)] : array(v.numbers, integer),
		assignedAt: string(v.assignedAt),
		status: status(v.status)
	};
}
export function audit(value: unknown): RaffleAuditEntry {
	const v = object(value);
	return { id: string(v.id), action: string(v.action), details: string(v.details), occurredAt: string(v.occurredAt) };
}

export function issuedTicket(value: unknown): RaffleIssuedTicket {
	const v = object(value);
	return {
		ticketId: string(v.ticketId),
		printedCode: v.printedCode == null ? null : string(v.printedCode),
		participantId: string(v.participantId),
		participantName: string(v.participantName),
		number: integer(v.number),
		isPrinted: boolean(v.isPrinted),
		assignedAt: string(v.assignedAt)
	};
}

export function printedNumber(value: unknown): PrintedRaffleNumber {
	const v = object(value);
	return {
		id: string(v.id),
		code: string(v.code),
		number: integer(v.number),
		qrCodeValue: string(v.qrCodeValue),
		generatedAt: string(v.generatedAt),
		registeredAt: nullableString(v.registeredAt),
		participantId: nullableString(v.participantId),
		participantName: nullableString(v.participantName)
	};
}
