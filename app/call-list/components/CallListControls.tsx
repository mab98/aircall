"use client";

import { useMemo } from "react";
import type { CallFilterStatus } from "@/lib/api";
import { FormControl, MenuItem, Select } from "@mui/material";
import { callFilterOptions } from "./constants";

export type CallListControlsProps = {
  callFilter?: CallFilterStatus;
  handleFilterChange?: (nextFilter: CallFilterStatus) => void;
  page?: number;
  pageCount?: number;
  handlePageChange?: (nextPage: number) => void;
  sessionSummary?: string;
  showFilter?: boolean;
  showPagination?: boolean;
};

export function CallListControls({
  callFilter,
  handleFilterChange,
  page,
  pageCount,
  handlePageChange,
  sessionSummary,
  showFilter = true,
  showPagination = true,
}: CallListControlsProps) {
  const pages = useMemo(() => {
    if (!showPagination || !pageCount || pageCount <= 0) {
      return [];
    }
    const maxPages = Math.min(Math.max(pageCount, 1), 10);
    return Array.from({ length: maxPages }, (_, idx) => idx + 1);
  }, [pageCount, showPagination]);

  return (
    <div className="flex flex-col gap-4 md:gap-2">
      {showFilter && handleFilterChange && (
        <div className="flex items-center gap-2">
          <p className="text-sm text-slate-500 my-5">Filter by:</p>
          <FormControl size="small" variant="outlined" sx={{ minWidth: 140 }}>
            <Select
              labelId="call-status-filter-label"
              id="call-status-filter"
              value={callFilter}
              onChange={(event) =>
                handleFilterChange(event.target.value as CallFilterStatus)
              }
            >
              {callFilterOptions.map((option) => (
                <MenuItem key={option.value} value={option.value}>
                  {option.label}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        </div>
      )}
      {showPagination && handlePageChange && typeof page === "number" && (
        <div className="flex flex-col items-center justify-center gap-3 py-3">
          <div className="flex items-center gap-1 bg-white px-2 py-1">
            <button
              type="button"
              disabled={page === 1}
              onClick={() => handlePageChange(Math.max(1, page - 1))}
              className="flex h-8 w-8 items-center justify-center rounded-full text-sm font-semibold text-slate-500 transition hover:bg-slate-100 disabled:text-slate-300 disabled:hover:bg-transparent"
            >
              ←
            </button>
            <div className="flex items-center gap-1">
              {pages.map((value) => (
                <button
                  key={value}
                  type="button"
                  onClick={() => handlePageChange(value)}
                  className={`flex h-8 w-8 items-center justify-center text-sm font-semibold transition ${
                    value === page
                      ? "bg-[#4f46f8] rounded-md text-white"
                      : "text-slate-600 hover:bg-slate-100"
                  }`}
                >
                  {value}
                </button>
              ))}
            </div>
            <button
              type="button"
              disabled={page === pageCount}
              onClick={() =>
                handlePageChange(Math.min(pageCount ?? 1, page + 1))
              }
              className="flex h-8 w-8 items-center justify-center rounded-full text-sm font-semibold text-slate-500 transition hover:bg-slate-100 disabled:text-slate-300 disabled:hover:bg-transparent"
            >
              →
            </button>
          </div>
          <p className="text-xs text-slate-500">{sessionSummary}</p>
        </div>
      )}
    </div>
  );
}
