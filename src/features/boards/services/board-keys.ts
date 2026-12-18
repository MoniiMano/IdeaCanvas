export const boardKeys = {
  list: ["boards"] as const,
  detail: (id: string) => ["boards", id] as const,
};
