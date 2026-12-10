import { useId, useState } from "react";
import { Button, Dialog, DialogActions, DialogContent, DialogContentText, DialogTitle, TextField } from "@mui/material";

type Props = {
	pending: boolean;
	onClose: () => void;
	onConfirm: (reason: string) => void;
};

export function RaffleCancellationDialog({ pending, onClose, onConfirm }: Props) {
	const [reason, setReason] = useState("");
	const titleId = useId();
	const descriptionId = useId();

	return (
		<Dialog
			open
			fullWidth
			maxWidth="sm"
			onClose={pending ? undefined : onClose}
			aria-labelledby={titleId}
			aria-describedby={descriptionId}
			slotProps={{ paper: { sx: { borderRadius: 3, backgroundImage: "none" } } }}
		>
			<DialogTitle id={titleId} sx={{ pb: 1 }}>
				Cancelar sorteio?
			</DialogTitle>
			<DialogContent>
				<DialogContentText id={descriptionId} sx={{ mb: 3 }}>
					O sorteio será encerrado sem novas extrações. O motivo ficará disponível na auditoria pública. Essa ação não pode ser
					desfeita.
				</DialogContentText>
				<TextField
					autoFocus
					fullWidth
					multiline
					minRows={4}
					disabled={pending}
					label="Motivo público do cancelamento"
					placeholder="Informe por que o sorteio será cancelado"
					value={reason}
					onChange={(event) => setReason(event.target.value)}
					slotProps={{ htmlInput: { maxLength: 500 } }}
					helperText={`${reason.length}/500 caracteres`}
				/>
			</DialogContent>
			<DialogActions sx={{ px: 3, pb: 3, gap: 1, flexWrap: "wrap" }}>
				<Button onClick={onClose} disabled={pending} color="inherit">
					Manter sorteio
				</Button>
				<Button
					variant="contained"
					color="error"
					disableElevation
					disabled={pending || !reason.trim()}
					onClick={() => onConfirm(reason.trim())}
				>
					{pending ? "Cancelando..." : "Confirmar cancelamento"}
				</Button>
			</DialogActions>
		</Dialog>
	);
}
