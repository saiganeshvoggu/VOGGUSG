export const monthYear = (iso: string) =>
  new Intl.DateTimeFormat("en-GB", { month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(iso));

export const statusLabel = { active: "Active", in_progress: "In progress", expired: "Expired", completed: "Completed" } as const;
