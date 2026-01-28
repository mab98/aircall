import type { Call } from "@/lib/api";
import type { ReactNode } from "react";

export type ColumnDef = {
  key?: keyof Call;
  label: string;
  render?: (call: Call) => ReactNode;
};
