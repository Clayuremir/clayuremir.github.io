"use client";

/**
 * Hand-off from product pages to the studio ("Add to my design"), kept
 * dependency-free so product pages don't pull the studio's code into their
 * bundles. The studio reads it back in intents.ts (validated there).
 */
export const ADD_KEY = "dreamroom:add-item";

function store(key: string, value: unknown) {
  try {
    window.sessionStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

/** Called by a product page right before it navigates to the studio. */
export const queueAddItem = (furnitureId: string, color?: string) => store(ADD_KEY, { furnitureId, color });
