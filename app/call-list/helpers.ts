export const formatDuration = (seconds: number) => {
  const mins = Math.floor(seconds / 60);
  const secs = Math.round(seconds % 60);
  const units = mins === 1 ? "minute" : "minutes";
  return `${mins} ${units} ${secs.toString().padStart(2, "0")} seconds`;
};

export const formatDate = (value: string) =>
  new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  })
    .format(new Date(value))
    .replace(/\//g, "-");
