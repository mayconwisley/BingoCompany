import { describe, expect, it } from "vitest";
import { verifyRaffle } from "./verifyRaffle";
import { raffleFixture } from "../tests/raffleFixture";
async function hash(payload: string) {
	return Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(payload))), (b) =>
		b.toString(16).padStart(2, "0")
	)
		.join("")
		.toUpperCase();
}
async function proof() {
	const snapshotPayload = JSON.stringify({
		version: 1,
		raffleId: "raffle-1",
		minimum: 1,
		maximum: 100,
		prizes: ["TV", "Bicicleta"],
		eligibleNumbers: [1, 2]
	});
	const snapshotHash = await hash(snapshotPayload);
	const verificationPayload = JSON.stringify({ version: 1, snapshotHash, sequence: [2, 1], secret: "A".repeat(64) });
	return raffleFixture({
		status: "Cancelled",
		assignedCount: 2,
		snapshotPayload,
		snapshotHash,
		verificationPayload,
		sequenceHash: await hash(verificationPayload),
		extractions: [
			{ id: "d1", position: 1, number: 2, prize: "TV", drawnAt: "2026-12-08T12:00:00Z", revealedAt: null, winnerName: null }
		]
	});
}
describe("verifyRaffle", () => {
	it("confere hashes, elegibilidade e extrações", async () => {
		expect(await verifyRaffle(await proof())).toBe(true);
	});
	it("detecta adulteração do snapshot ou do resultado", async () => {
		const raffle = await proof();
		expect(await verifyRaffle({ ...raffle, snapshotPayload: raffle.snapshotPayload + " " })).toBe(false);
		expect(await verifyRaffle({ ...raffle, extractions: [{ ...raffle.extractions[0], number: 1 }] })).toBe(false);
	});
	it("rejeita sequência repetida mesmo com hash correspondente", async () => {
		const raffle = await proof();
		const verificationPayload = JSON.stringify({
			version: 1,
			snapshotHash: raffle.snapshotHash,
			sequence: [2, 2],
			secret: "A".repeat(64)
		});
		expect(await verifyRaffle({ ...raffle, verificationPayload, sequenceHash: await hash(verificationPayload) })).toBe(false);
	});
});
