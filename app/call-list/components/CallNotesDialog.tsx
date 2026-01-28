"use client";

import CloseIcon from "@mui/icons-material/Close";
import {
  Box,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  IconButton,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import type { Call } from "@/lib/api";
import { formatDate, formatDuration } from "./helpers";

type CallNotesDialogProps = {
  open: boolean;
  call: Call | null;
  modalNote: string;
  onModalNoteChange: (value: string) => void;
  onSave: () => void;
  onClose: () => void;
};

export function CallNotesDialog({
  open,
  call,
  modalNote,
  onModalNoteChange,
  onSave,
  onClose,
}: CallNotesDialogProps) {
  return (
    <Dialog open={open} onClose={onClose} fullWidth>
      <DialogTitle className="px-4 pb-1 pt-6">
        <Stack
          direction="row"
          alignItems="center"
          justifyContent="space-between"
          className="gap-3"
        >
          <Typography variant="h6" fontWeight={700}>
            Add Notes
          </Typography>
          <IconButton
            size="small"
            onClick={onClose}
            aria-label="Close notes dialog"
          >
            <CloseIcon fontSize="small" />
          </IconButton>
        </Stack>
        {call && (
          <Typography
            variant="body2"
            color="primary"
            className="mt-1 font-semibold text-[#4f46f8]"
          >
            Call ID {call.id}
          </Typography>
        )}
      </DialogTitle>
      <DialogContent className="space-y-4 px-6 pb-6 pt-3">
        {call && (
          <Box className="p-2">
            <Stack spacing={2}>
              <Typography variant="body2" color="text.secondary">
                <strong>Call Type:</strong> {call.call_type}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                <strong>Duration:</strong> {formatDuration(call.duration)}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                <strong>From:</strong> {call.from}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                <strong>To:</strong> {call.to}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                <strong>Via:</strong> {call.via}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                <strong>Created at:</strong> {formatDate(call.created_at)}
              </Typography>
            </Stack>
          </Box>
        )}
        <TextField
          variant="outlined"
          label="Notes"
          multiline
          minRows={4}
          fullWidth
          value={modalNote}
          onChange={(event) => onModalNoteChange(event.target.value)}
        />
      </DialogContent>
      <DialogActions className="w-full px-6 pb-6 pt-0">
        <button
          type="button"
          onClick={onSave}
          className="bg-[#4f46f8] w-full py-1 text-sm rounded-sm text-white transition hover:bg-[#1667d6] focus:outline-none focus:ring-2 focus:ring-blue-300 disabled:opacity-60 cursor-pointer"
        >
          Save
        </button>
      </DialogActions>
    </Dialog>
  );
}
