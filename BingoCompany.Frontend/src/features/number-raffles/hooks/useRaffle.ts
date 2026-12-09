import { useCallback, useEffect, useRef, useState } from "react";
import { getErrorMessage } from "../../../shared/api/getErrorMessage";
import { raffleApi } from "../api/raffleApi";
import type { RaffleView } from "../model/types";
import { useLiveRaffle } from "./useLiveRaffle";

type Resource = { code: string; data?: RaffleView; error?: string };
export function useRaffle(code: string) {
	const [resource, setResource] = useState<Resource>();
	const activeRequest = useRef<AbortController | null>(null);
	const reload = useCallback(async () => {
		activeRequest.current?.abort();
		const request = new AbortController();
		activeRequest.current = request;
		try {
			const data = await raffleApi.get(code, request.signal);
			if (!request.signal.aborted) setResource({ code, data });
		} catch (exception) {
			if (!request.signal.aborted)
				setResource((previous) => ({
					code,
					data: previous?.code === code ? previous.data : undefined,
					error: getErrorMessage(exception)
				}));
		}
	}, [code]);
	useEffect(() => {
		void reload();
		return () => activeRequest.current?.abort();
	}, [reload]);
	const current = resource?.code === code ? resource : undefined;
	useLiveRaffle(current?.data?.id, reload);
	return { data: current?.data, error: current?.error, loading: !current, reload };
}
