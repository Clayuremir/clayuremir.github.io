/** Choice lists for the forms — kept free of Zod so pages can render them without loading the validator. */

export const ROOM_TYPES = [
  { value: "living", label: "Living room" },
  { value: "bedroom", label: "Bedroom" },
  { value: "kitchen", label: "Kitchen" },
  { value: "office", label: "Home office" },
  { value: "other", label: "Something else" },
] as const;

export const BUDGET_RANGES = [
  { value: "under-5k", label: "Under $5,000" },
  { value: "5k-15k", label: "$5,000 – $15,000" },
  { value: "15k-30k", label: "$15,000 – $30,000" },
  { value: "30k-60k", label: "$30,000 – $60,000" },
  { value: "60k-plus", label: "$60,000+" },
] as const;

export const CONTACT_METHODS = [
  { value: "email", label: "Email" },
  { value: "phone", label: "Phone call" },
  { value: "video", label: "Video call" },
] as const;

/** Star ratings for the review form, with the word shown beside the stars. */
export const RATINGS = [
  { value: "1", label: "Poor" },
  { value: "2", label: "Fair" },
  { value: "3", label: "Good" },
  { value: "4", label: "Very good" },
  { value: "5", label: "Excellent" },
] as const;

/** The label for a choice's value (falls back to the value itself). */
export const labelOf = (list: readonly { value: string; label: string }[], value: string) =>
  list.find((item) => item.value === value)?.label ?? value;
