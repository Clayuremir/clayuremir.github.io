export const SHOTS = ["day", "evening", "before", "after"] as const;
export type Shot = (typeof SHOTS)[number];
