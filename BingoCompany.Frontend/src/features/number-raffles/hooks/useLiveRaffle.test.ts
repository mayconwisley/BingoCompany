import { act, renderHook, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { useLiveRaffle } from "./useLiveRaffle";
const hub = vi.hoisted(() => ({ start: vi.fn(), stop: vi.fn(), invoke: vi.fn(), on: vi.fn(), onreconnected: vi.fn() }));
vi.mock("@microsoft/signalr", () => ({
	HubConnectionBuilder: class {
		withUrl() {
			return this;
		}
		withAutomaticReconnect() {
			return this;
		}
		build() {
			return hub;
		}
	}
}));
describe("useLiveRaffle", () => {
	beforeEach(() => {
		vi.clearAllMocks();
		hub.start.mockResolvedValue(undefined);
		hub.stop.mockResolvedValue(undefined);
		hub.invoke.mockResolvedValue(undefined);
	});
	it("entra novamente no grupo e recarrega o estado após reconexão", async () => {
		const reload = vi.fn().mockResolvedValue(undefined);
		const { unmount } = renderHook(() => useLiveRaffle("raffle-1", reload));
		await waitFor(() => expect(hub.invoke).toHaveBeenCalledWith("JoinRaffle", "raffle-1"));
		await waitFor(() => expect(reload).toHaveBeenCalledTimes(1));
		const reconnect: () => Promise<void> = hub.onreconnected.mock.calls[0][0];
		await act(async () => {
			await reconnect();
		});
		expect(hub.invoke).toHaveBeenCalledTimes(2);
		expect(reload).toHaveBeenCalledTimes(2);
		const changed: () => Promise<void> = hub.on.mock.calls[0][1];
		await act(async () => {
			await changed();
		});
		expect(reload).toHaveBeenCalledTimes(3);
		unmount();
		expect(hub.stop).toHaveBeenCalled();
	});
});
