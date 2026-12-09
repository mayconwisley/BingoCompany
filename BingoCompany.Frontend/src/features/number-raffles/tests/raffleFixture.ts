import type { RaffleView } from "../model/types";
export function raffleFixture(overrides: Partial<RaffleView> = {}): RaffleView {
	return {
		id: "raffle-1",
		publicCode: "CODE",
		name: "Festa",
		minimum: 1,
		maximum: 100,
		status: "RegistrationOpen",
		assignedCount: 2,
		prizes: ["TV", "Bicicleta"],
		prizeDetails: [
			{ position: 1, name: "TV", imageDataUrl: null },
			{ position: 2, name: "Bicicleta", imageDataUrl: null }
		],
		numbersPerParticipant: 1,
		allowRepeatWinners: false,
		participantCount: 2,
		revision: 1,
		closedAt: null,
		snapshotPayload: null,
		snapshotHash: null,
		sequenceHash: null,
		verificationPayload: null,
		extractions: [],
		...overrides
	};
}
