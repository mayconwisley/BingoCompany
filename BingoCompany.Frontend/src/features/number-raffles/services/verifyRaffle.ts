import type { RaffleView } from "../model/types";

async function hash(value: string) {
	const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value));
	return Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, "0"))
		.join("")
		.toUpperCase();
}
function object(value: unknown): value is Record<string, unknown> {
	return typeof value === "object" && value !== null && !Array.isArray(value);
}
function numbers(value: unknown): value is number[] {
	return Array.isArray(value) && value.every((number) => typeof number === "number" && Number.isSafeInteger(number));
}
export async function verifyRaffle(raffle: RaffleView): Promise<boolean> {
	if (raffle.status !== "Finished" && raffle.status !== "Cancelled") return false;
	if (
		raffle.status === "Finished" &&
		(raffle.extractions.length !== raffle.prizes.length || raffle.extractions.some((extraction) => !extraction.revealedAt))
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
			(snapshot.version !== 1 && snapshot.version !== 2) ||
			proof.version !== snapshot.version ||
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
		if (
			sequence.length !== raffle.assignedCount ||
			new Set(sequence).size !== sequence.length ||
			sequence.some((number) => number < raffle.minimum || number > raffle.maximum) ||
			JSON.stringify([...sequence].sort((a, b) => a - b)) !== JSON.stringify(snapshot.eligibleNumbers) ||
			JSON.stringify(snapshot.prizes) !== JSON.stringify(raffle.prizes)
		)
			return false;
		if (snapshot.version === 1)
			return raffle.extractions.every(
				(extraction, index) =>
					extraction.position === index + 1 && extraction.number === sequence[index] && extraction.prize === raffle.prizes[index]
			);
		if (
			snapshot.numbersPerParticipant !== raffle.numbersPerParticipant ||
			snapshot.allowRepeatWinners !== raffle.allowRepeatWinners ||
			!Array.isArray(snapshot.participants) ||
			!Array.isArray(snapshot.prizeDetails)
		)
			return false;
		const owners = new Map<number, string>();
		for (const entry of snapshot.participants) {
			if (
				!object(entry) ||
				typeof entry.number !== "number" ||
				!Number.isSafeInteger(entry.number) ||
				typeof entry.participantId !== "string" ||
				!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(entry.participantId) ||
				owners.has(entry.number)
			)
				return false;
			owners.set(entry.number, entry.participantId);
		}
		if (
			owners.size !== sequence.length ||
			sequence.some((number) => !owners.has(number)) ||
			new Set(owners.values()).size !== raffle.participantCount
		)
			return false;
		const ownerCounts = new Map<string, number>();
		for (const owner of owners.values()) {
			const count = (ownerCounts.get(owner) ?? 0) + 1;
			if (count > raffle.numbersPerParticipant) return false;
			ownerCounts.set(owner, count);
		}
		if (snapshot.prizeDetails.length !== raffle.prizeDetails.length) return false;
		for (let index = 0; index < raffle.prizeDetails.length; index++) {
			const frozen = snapshot.prizeDetails[index];
			const current = raffle.prizeDetails[index];
			if (
				!object(frozen) ||
				frozen.position !== index + 1 ||
				current.position !== index + 1 ||
				frozen.name !== current.name ||
				current.name !== raffle.prizes[index] ||
				frozen.imageHash !== (current.imageDataUrl ? await hash(current.imageDataUrl) : null)
			)
				return false;
		}
		const drawn = new Set<number>();
		const winners = new Set<string>();
		for (const [index, extraction] of raffle.extractions.entries()) {
			const next = sequence.find(
				(number) => !drawn.has(number) && (raffle.allowRepeatWinners || !winners.has(owners.get(number) ?? ""))
			);
			if (
				extraction.position !== index + 1 ||
				extraction.number !== next ||
				extraction.prize !== raffle.prizes[index] ||
				(extraction.prizeImageDataUrl ?? null) !== raffle.prizeDetails[index].imageDataUrl
			)
				return false;
			drawn.add(extraction.number);
			winners.add(owners.get(extraction.number) ?? "");
		}
		return true;
	} catch {
		return false;
	}
}
