"use client";

import { useCallback, useMemo } from "react";
import type { Call } from "@/lib/api";
import {
  Paper,
  Skeleton,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
} from "@mui/material";
import type { ColumnDef } from "./types";

type CallListTableProps = {
  columns: ColumnDef[];
  calls: Call[];
  isLoading: boolean;
  placeholderRowCount: number;
  emptyMessage?: string;
};

const placeholderRowHeight = 48;

export function CallListTable({
  columns,
  calls,
  isLoading,
  placeholderRowCount,
  emptyMessage = "No calls available yet.",
}: CallListTableProps) {
  const placeholderRows = useMemo(
    () => Array.from({ length: placeholderRowCount }, (_, idx) => idx),
    [placeholderRowCount],
  );

  const renderColumnCell = useCallback((call: Call, column: ColumnDef) => {
    const value = column.key ? call[column.key] : undefined;
    return column.render ? column.render(call) : String(value ?? "");
  }, []);

  return (
    <TableContainer
      component={Paper}
      className="rounded-[30px] border border-slate-200 bg-white shadow-inner"
    >
      <Table size="small">
        <TableHead>
          <TableRow className="border-b border-slate-200 bg-slate-50">
            {columns.map((column) => (
              <TableCell
                key={column.label}
                className="text-xs font-semibold uppercase tracking-[0.3em] text-gray-500"
              >
                {column.label}
              </TableCell>
            ))}
          </TableRow>
        </TableHead>
        <TableBody>
          {isLoading ? (
            placeholderRows.map((rowIndex) => (
              <TableRow
                key={`placeholder-${rowIndex}`}
                className="border-b border-slate-100"
                sx={{ height: placeholderRowHeight }}
              >
                {columns.map((column) => (
                  <TableCell key={`placeholder-${column.label}-${rowIndex}`}>
                    <Skeleton variant="text" width="100%" height={28} />
                  </TableCell>
                ))}
              </TableRow>
            ))
          ) : calls.length === 0 ? (
            <TableRow>
              <TableCell colSpan={columns.length}>
                <p className="text-sm text-slate-500">{emptyMessage}</p>
              </TableCell>
            </TableRow>
          ) : (
            calls.map((call) => (
              <TableRow
                key={call.id}
                className="border-b border-slate-100 hover:bg-slate-50"
              >
                {columns.map((column) => (
                  <TableCell key={`${call.id}-${column.label}`}>
                    {renderColumnCell(call, column)}
                  </TableCell>
                ))}
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>
    </TableContainer>
  );
}
