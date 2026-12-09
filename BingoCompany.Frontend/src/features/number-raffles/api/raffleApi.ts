import { http } from "../../../shared/api/httpClient";
import type { RaffleAction, RaffleDraft } from "../model/types";
import { array, audit, summary, ticket, view } from "./raffleContracts";
const company = "/api/company/number-raffles";
const publicPath = (code: string) => `/api/number-raffles/${encodeURIComponent(code)}`;
export const raffleApi = {
	list: async (page = 1) => array(await http<unknown>(`${company}?page=${page}`), summary),
	create: async (draft: RaffleDraft) => summary(await http<unknown>(company, { method: "POST", body: JSON.stringify(draft) })),
	get: async (code: string, signal?: AbortSignal) => view(await http<unknown>(publicPath(code), { signal })),
	mine: async (page = 1) => array(await http<unknown>(`/api/number-raffles/mine?page=${page}`), ticket),
	ticket: async (code: string) => {
		const value = await http<unknown>(`${publicPath(code)}/ticket`);
		return value == null ? null : ticket(value);
	},
	join: async (code: string) => ticket(await http<unknown>(`${publicPath(code)}/join`, { method: "POST" })),
	audit: async (code: string, page = 1) => array(await http<unknown>(`${publicPath(code)}/audit?page=${page}`), audit),
	execute: async (
		code: string,
		action: RaffleAction,
		command: { requestId?: string; expectedPosition?: number; extractionId?: string; reason?: string } = {}
	) => view(await http<unknown>(`${company}/${encodeURIComponent(code)}/${action}`, { method: "POST", body: JSON.stringify(command) }))
};
