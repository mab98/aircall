import type { CallFilterStatus } from "@/lib/api";

export const callFilterOptions: { value: CallFilterStatus; label: string }[] = [
  { value: "all", label: "All" },
  { value: "archived", label: "Archived" },
  { value: "unarchived", label: "Unarchived" },
];
