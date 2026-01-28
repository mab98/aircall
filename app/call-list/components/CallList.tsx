"use client";

import { useAuth } from "@/app/context/AuthProvider";
import type { Call } from "@/lib/api";
import { CallListControls } from "./CallListControls";
import { CallListTable } from "./CallListTable";
import { CallNotesDialog } from "./CallNotesDialog";
import { ColumnDef } from "./types";
import { formatDate, formatDuration } from "./helpers";
import { useCallback, useMemo, useState } from "react";

export default function CallList() {
  const {
    user,
    calls,
    isLoadingCalls,
    handleAddNote,
    page,
    totalCalls,
    itemsPerPage,
    handlePageChange,
    callFilter,
    handleFilterChange,
    sessionSummary,
  } = useAuth();
  const [selectedCall, setSelectedCall] = useState<Call | null>(null);
  const [modalNote, setModalNote] = useState("");

  const handleOpenNoteDialog = useCallback((call: Call) => {
    setSelectedCall(call);
    setModalNote("");
  }, []);

  const handleDialogClose = useCallback(() => {
    setSelectedCall(null);
    setModalNote("");
  }, []);

  const columnsConfig = useMemo<ColumnDef[]>(
    () => [
      {
        label: "Call type",
        render: (call) => (
          <p
            className={`capitalize ${
              call.call_type === "voicemail"
                ? "text-[#1977ff]"
                : call.call_type === "answered"
                  ? "text-green-500"
                  : "text-red-500"
            }`}
          >
            {call.call_type === "voicemail" ? "Voice Mail" : call.call_type}
          </p>
        ),
      },
      {
        key: "direction",
        label: "Direction",
        render: (call) => (
          <p className="capitalize text-[#1977ff]">{call.direction}</p>
        ),
      },
      {
        label: "Duration",
        render: (call) => (
          <div className="flex flex-col gap-1">
            <p className="text-sm font-medium text-slate-900">
              {formatDuration(call.duration)}
            </p>
            <p className="text-xs text-[#1977ff]">
              ({Math.round(call.duration)} seconds)
            </p>
          </div>
        ),
      },
      { key: "from", label: "From" },
      { key: "to", label: "To" },
      { key: "via", label: "Via" },
      {
        label: "Created at",
        render: (call) => formatDate(call.created_at),
      },
      {
        label: "Status",
        render: (call) => (
          <div className="flex justify-center items-center">
            <div
              className={`px-3 py-1 rounded-sm ${
                call.is_archived ? "bg-emerald-50" : "bg-gray-200"
              }`}
            >
              <span
                className={`text-sm font-medium ${
                  call.is_archived ? "text-emerald-500" : "text-gray-500"
                }`}
              >
                {call.is_archived ? "Archived" : "Unarchive"}
              </span>
            </div>
          </div>
        ),
      },
      {
        label: "Actions",
        render: (call) => (
          <button
            type="button"
            onClick={() => handleOpenNoteDialog(call)}
            className="bg-[#4f46f8] px-4 py-1 text-sm rounded-sm text-white transition hover:bg-[#1667d6] focus:outline-none focus:ring-2 focus:ring-blue-300 disabled:opacity-60 cursor-pointer"
          >
            Add Note
          </button>
        ),
      },
    ],
    [handleOpenNoteDialog],
  );

  const pageCount = useMemo(
    () => Math.max(1, Math.ceil(totalCalls / Math.max(1, itemsPerPage))),
    [totalCalls, itemsPerPage],
  );

  const placeholderRowCount = Math.max(itemsPerPage ?? 10, 10);

  const handleSaveNote = useCallback(async () => {
    if (!selectedCall || !modalNote.trim()) {
      return;
    }
    await handleAddNote(selectedCall.id, modalNote.trim());
    handleDialogClose();
  }, [handleAddNote, handleDialogClose, modalNote, selectedCall]);

  if (!user) {
    return null;
  }

  return (
    <div className="flex flex-col gap-2 border border-slate-200 bg-white p-8">
      <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
        <div>
          <p className="text-2xl text-slate-900">
            Turing Technologies Frontend Test
          </p>
        </div>
      </div>

      <CallListControls
        callFilter={callFilter}
        handleFilterChange={handleFilterChange}
        showPagination={false}
      />

      <CallListTable
        columns={columnsConfig}
        calls={calls}
        isLoading={isLoadingCalls}
        placeholderRowCount={placeholderRowCount}
      />

      <CallListControls
        page={page}
        pageCount={pageCount}
        handlePageChange={handlePageChange}
        sessionSummary={sessionSummary}
        showFilter={false}
      />

      <CallNotesDialog
        open={Boolean(selectedCall)}
        call={selectedCall}
        modalNote={modalNote}
        onModalNoteChange={setModalNote}
        onSave={handleSaveNote}
        onClose={handleDialogClose}
      />
    </div>
  );
}
