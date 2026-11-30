const priceFormatter = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0,
});

/** Format a whole-dollar amount, e.g. 3480 → "$3,480". */
export function formatPrice(amount: number) {
  return priceFormatter.format(amount);
}

/** Format centimetre dimensions as "W 230 × D 95 × H 82 cm". */
export function formatDimensions(d: { w: number; d: number; h: number }) {
  return `W ${d.w} × D ${d.d} × H ${d.h} cm`;
}
