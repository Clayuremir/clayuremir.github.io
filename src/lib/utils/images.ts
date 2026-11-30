/**
 * Build an Unsplash CDN URL. Next/Image resizes it further per `sizes`,
 * so the width here is just an upper bound for the source fetch.
 */
export function unsplash(id: string, width = 2000) {
  return `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${width}&q=80`;
}
