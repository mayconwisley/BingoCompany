import { describe, expect, it } from "vitest";
import { view, ticket } from "./raffleContracts";
import { raffleFixture } from "../tests/raffleFixture";
describe("contratos de sorteio", () => {
	it("valida contratos externos sem aceitar estados desconhecidos", () => {
		expect(view(raffleFixture()).name).toBe("Festa");
		expect(() => view({ ...raffleFixture(), status: "Unknown" })).toThrow();
		expect(() => view({ ...raffleFixture(), assignedCount: 1.5 })).toThrow();
	});
	it("rejeita número de participante sem contrato válido", () => {
		expect(() => ticket({ number: "37" })).toThrow();
	});
});
