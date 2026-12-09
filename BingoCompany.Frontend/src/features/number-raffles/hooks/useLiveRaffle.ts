import { useEffect } from "react";
import { HubConnectionBuilder } from "@microsoft/signalr";
import { API_URL } from "../../../shared/api/httpClient";

export function useLiveRaffle(id: string | undefined, reload: () => Promise<void>) {
	useEffect(() => {
		if (!id) return;
		let disposed = false;
		const connection = new HubConnectionBuilder().withUrl(`${API_URL}/hubs/number-raffles`).withAutomaticReconnect().build();
		connection.on("RaffleChanged", reload);
		const join = async () => {
			try {
				await connection.invoke("JoinRaffle", id);
				if (!disposed) await reload();
			} catch {
				/* A consulta periódica recupera o estado quando o hub estiver indisponível. */
			}
		};
		connection.onreconnected(join);
		void connection
			.start()
			.then(join)
			.catch(() => {
				/* A consulta periódica mantém a sincronização. */
			});
		const interval = window.setInterval(() => {
			void reload();
		}, 15000);
		return () => {
			disposed = true;
			window.clearInterval(interval);
			void connection.stop();
		};
	}, [id, reload]);
}
