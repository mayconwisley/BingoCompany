import { useId } from "react";
import type { ReactNode } from "react";

const createdAtFormatter = new Intl.DateTimeFormat("pt-BR", { dateStyle: "medium", timeStyle: "short" });
type Props = {
	name: string;
	status: string;
	category: string;
	publicCode: string;
	createdAt: string;
	details?: ReactNode;
	actions: ReactNode;
};

export function AdminEventCard({ name, status, category, publicCode, createdAt, details, actions }: Props) {
	const headingId = useId();
	return (
		<article className="event admin-event-card" aria-labelledby={headingId}>
			<div className="event-card-header">
				<span className="badge">{status}</span>
				<span className="event-marking-mode">{category}</span>
			</div>
			<h2 id={headingId}>{name}</h2>
			<dl className="event-details">
				<div>
					<dt>Código público</dt>
					<dd className="event-public-code">{publicCode}</dd>
				</div>
				<div>
					<dt>Criado em</dt>
					<dd>
						<time dateTime={createdAt}>{createdAtFormatter.format(new Date(createdAt))}</time>
					</dd>
				</div>
				{details}
			</dl>
			<div className="event-actions">{actions}</div>
		</article>
	);
}
