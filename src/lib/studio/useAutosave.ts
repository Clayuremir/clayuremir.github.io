"use client";

import { useEffect } from "react";
import { designOf, useStudioStore } from "@/store/studioStore";
import { loadAutosave, writeAutosave } from "./persistence";
import { takeIntent, type StudioIntent } from "./intents";
import { designFromTemplate } from "./templates";

const SAVE_DELAY = 600;

/**
 * Whether this page load has already restored the saved design. The effect can
 * run more than once (React dev mode, and Next.js re-showing a kept route);
 * restoring again would wipe the undo history.
 */
let restored = false;

interface AutosaveCallbacks {
  /** The last design on this device was restored. */
  onRestored?: () => void;
  /** A template or product was applied on top of it (undoable). */
  onIntent?: (intent: StudioIntent, addedUid: string | null) => void;
}

/**
 * Restore the last design on this device when the studio opens, apply what
 * another page asked for (template or product — see intents.ts),
 * then save every change (debounced). Progress is reported through the
 * store's `saveState` / `savedAt`.
 */
export function useAutosave({ onRestored, onIntent }: AutosaveCallbacks = {}) {
  useEffect(() => {
    const store = useStudioStore.getState();
    const intent = takeIntent();
    if (!restored) {
      const saved = loadAutosave();
      if (saved) {
        store.loadDesign(saved, "restore");
        store.setSaveState("saved", Date.now());
        if (!intent) onRestored?.();
      }
      restored = true;
    }

    let addedUid: string | null = null;
    if (intent?.kind === "template") store.loadDesign(designFromTemplate(intent.template), "open");
    if (intent?.kind === "add") addedUid = store.addItem(intent.furnitureId, { color: intent.color });
    if (intent) onIntent?.(intent, addedUid);

    let timer: number | undefined;
    // Design fields are replaced immutably, so reference checks are enough to spot a change.
    let previous = Object.values(designOf(useStudioStore.getState()));
    const save = () => {
      const ok = writeAutosave(designOf(useStudioStore.getState()));
      useStudioStore.getState().setSaveState(ok ? "saved" : "unavailable", ok ? Date.now() : null);
    };
    if (intent) save();
    const unsubscribe = useStudioStore.subscribe((state) => {
      const next = Object.values(designOf(state));
      if (next.every((value, i) => value === previous[i])) return;
      previous = next;
      window.clearTimeout(timer);
      timer = window.setTimeout(save, SAVE_DELAY);
    });

    return () => {
      window.clearTimeout(timer);
      unsubscribe();
    };
    // Runs once per studio session.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
}
