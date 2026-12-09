import type { RaffleView } from "../model/types";

async function hash(value: string): Promise<string> {
	const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value));
	return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, "0"))
		.join("")
		.toUpperCase();
}
function object(value: unknown): value is Record<string, unknown> {
	return typeof value === "object" && value !== null;
}
function numbers(value: unknown): value is number[] {
	return Array.isArray(value) && value.every((n) => typeof n === "number" && Number.isSafeInteger(n));
}
export async function verifyRaffle(raffle: RaffleView): Promise<boolean> {
	if (raffle.status !== "Finished" && raffle.status !== "Cancelled") return false;
	if (
		raffle.status === "Finished" &&
		(raffle.extractions.length !== raffle.prizes.length || raffle.extractions.some((e) => !e.revealedAt))
	)
		return false;
	if (!raffle.snapshotPayload || !raffle.snapshotHash || !raffle.verificationPayload || !raffle.sequenceHash) return false;
	if ((await hash(raffle.snapshotPayload)) !== raffle.snapshotHash || (await hash(raffle.verificationPayload)) !== raffle.sequenceHash)
		return false;
	try {
		const snapshot: unknown = JSON.parse(raffle.snapshotPayload);
		const proof: unknown = JSON.parse(raffle.verificationPayload);
		if (
			!object(snapshot) ||
			!object(proof) ||
			snapshot.version !== 1 ||
			proof.version !== 1 ||
			proof.snapshotHash !== raffle.snapshotHash ||
			snapshot.raffleId !== raffle.id ||
			snapshot.minimum !== raffle.minimum ||
			snapshot.maximum !== raffle.maximum ||
			typeof proof.secret !== "string" ||
			!/^[A-F0-9]{64}$/.test(proof.secret) ||
			!numbers(snapshot.eligibleNumbers) ||
			!numbers(proof.sequence)
		)
			return false;
		const sequence = proof.sequence;
		const eligible = snapshot.eligibleNumbers;
		if (
			sequence.length !== raffle.assignedCount ||
			new Set(sequence).size !== sequence.length ||
			sequence.some((n) => n < raffle.minimum || n > raffle.maximum) ||
			JSON.stringify([...sequence].sort((a, b) => a - b)) !== JSON.stringify(eligible) ||
			JSON.stringify(snapshot.prizes) !== JSON.stringify(raffle.prizes)
		)
			return false;
		return raffle.extractions.every((e, i) => e.position === i + 1 && e.number === sequence[i] && e.prize === raffle.prizes[i]);
	} catch {
		return false;
	}
}
