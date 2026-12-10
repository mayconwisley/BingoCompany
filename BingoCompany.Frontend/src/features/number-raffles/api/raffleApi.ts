import { http } from "../../../shared/api/httpClient";
import type { RegisterPrintedNumber, PrintedNumberRequest, RaffleConfiguration, RaffleAction, RaffleDraft } from "../model/types";
import { printedNumber, array, audit, issuedTicket, summary, ticket, view } from "./raffleContracts";
const company = "/api/company/number-raffles";
const publicPath = (code: string) => `/api/number-raffles/${encodeURIComponent(code)}`;
export const raffleApi = {
	generatePrinted: async (code: string, requestId: string, quantity: number) =>
		array(
			await http<unknown>(`${company}/${encodeURIComponent(code)}/printed-numbers/generate`, {
				method: "POST",
				body: JSON.stringify({ requestId, quantity })
			}),
			printedNumber
		),
	registerPrinted: async (code: string, request: RegisterPrintedNumber) =>
		issuedTicket(
			await http<unknown>(`${company}/${encodeURIComponent(code)}/printed-numbers/register`, {
				method: "POST",
				body: JSON.stringify(request)
			})
		),
	printed: async (code: string, page = 1, batchId?: string, participantId?: string) =>
		array(
			await http<unknown>(
				`${company}/${encodeURIComponent(code)}/printed-numbers?page=${page}${batchId ? `&batchId=${encodeURIComponent(batchId)}` : ""}${participantId ? `&participantId=${encodeURIComponent(participantId)}` : ""}`
			),
			printedNumber
		),
	list: async (page = 1) => array(await http<unknown>(`${company}?page=${page}`), summary),
	create: async (draft: RaffleDraft) => summary(await http<unknown>(company, { method: "POST", body: JSON.stringify(draft) })),
	get: async (code: string, signal?: AbortSignal) => view(await http<unknown>(publicPath(code), { signal })),
	mine: async (page = 1) => array(await http<unknown>(`/api/number-raffles/mine?page=${page}`), ticket),
	ticket: async (code: string) => {
		const value = await http<unknown>(`${publicPath(code)}/ticket`);
		return value == null ? null : ticket(value);
	},
	join: async (code: string) => ticket(await http<unknown>(`${publicPath(code)}/join`, { method: "POST" })),
	configure: async (code: string, request: RaffleConfiguration) =>
		view(await http<unknown>(`${company}/${encodeURIComponent(code)}/configuration`, { method: "PUT", body: JSON.stringify(request) })),
	issuePrinted: async (code: string, request: PrintedNumberRequest) =>
		array(
			await http<unknown>(`${company}/${encodeURIComponent(code)}/printed-numbers`, {
				method: "POST",
				body: JSON.stringify(request)
			}),
			issuedTicket
		),
	issued: async (code: string, page = 1, participantId?: string) =>
		array(
			await http<unknown>(
				`${company}/${encodeURIComponent(code)}/issued-numbers?page=${page}${participantId ? `&participantId=${encodeURIComponent(participantId)}` : ""}`
			),
			issuedTicket
		),
	audit: async (code: string, page = 1) => array(await http<unknown>(`${publicPath(code)}/audit?page=${page}`), audit),
	execute: async (
		code: string,
		action: RaffleAction,
		command: { requestId?: string; expectedPosition?: number; extractionId?: string; reason?: string } = {}
	) => view(await http<unknown>(`${company}/${encodeURIComponent(code)}/${action}`, { method: "POST", body: JSON.stringify(command) }))
};
