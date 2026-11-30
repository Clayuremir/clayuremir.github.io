"use client";

import { useEffect } from "react";
import { X } from "lucide-react";
import type { WallMode } from "@/types";
import { CAMERA_PRESETS } from "@/lib/studio/cameraPresets";
import { roomSummary } from "@/lib/studio/summary";
import { getFurniture } from "@/lib/data/furniture";
import { nudgeDirection } from "@/lib/studio/viewState";
import { useAutosave } from "@/lib/studio/useAutosave";
import { useMediaQuery } from "@/lib/utils/useMediaQuery";
import { useStudioStore } from "@/store/studioStore";
import { NewDesignDialog } from "./NewDesignDialog";
import { QuoteDialog } from "./QuoteDialog";
import { MobileSheet } from "./MobileSheet";
import { SelectionBar } from "./SelectionBar";
import { StudioPanels } from "./StudioPanels";
import { StudioTopBar } from "./StudioTopBar";
import { StudioViewport } from "./StudioViewport";
import { ViewToolbar } from "./ViewToolbar";

const WALL_CYCLE: WallMode[] = ["auto", "full", "low"];

/**
 * Keyboard shortcuts.
 * View: 1–5 presets, F fit, +/− zoom, W walls, D dimensions, P preview.
 * Selected piece: arrows nudge 5 cm (Shift 25 cm), R / Shift+R rotate 15°,
 * Delete remove, Ctrl/Cmd+D duplicate, Esc deselect (or exit preview).
 * History: Ctrl/Cmd+Z undo, Ctrl/Cmd+Shift+Z or Ctrl+Y redo (inputs keep their own undo).
 * Ctrl/Cmd+S confirms the design is saved (it autosaves). Nothing fires while a dialog is open.
 */
function useStudioShortcuts() {
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (document.querySelector("dialog[open]")) return;
      if ((event.metaKey || event.ctrlKey) && !event.altKey && event.key.toLowerCase() === "s") {
        event.preventDefault();
        useStudioStore.getState().notify("Saved on this device — it saves automatically");
        return;
      }
      const target = event.target as HTMLElement | null;
      if (target?.closest("input, textarea, select, [contenteditable='true']")) return;
      const store = useStudioStore.getState();
      const selected = store.selectedUid ? store.layout.find((item) => item.uid === store.selectedUid) : undefined;
      const mod = event.metaKey || event.ctrlKey;

      // Undo / redo: Ctrl/Cmd+Z, Ctrl/Cmd+Shift+Z or Ctrl+Y.
      if (mod && !event.altKey && (event.key.toLowerCase() === "z" || event.key.toLowerCase() === "y")) {
        event.preventDefault();
        if (event.key.toLowerCase() === "y" || event.shiftKey) store.redo();
        else store.undo();
        return;
      }

      if (mod && event.key.toLowerCase() === "d" && selected) {
        event.preventDefault();
        store.duplicateItem(selected.uid);
        return;
      }
      if (event.metaKey || event.ctrlKey || event.altKey) return;

      if (selected) {
        if (event.key === "Delete" || event.key === "Backspace") {
          event.preventDefault();
          store.removeItem(selected.uid);
          return;
        }
        if (event.key === "ArrowUp" || event.key === "ArrowDown" || event.key === "ArrowLeft" || event.key === "ArrowRight") {
          event.preventDefault();
          const step = event.shiftKey ? 0.25 : 0.05;
          if (selected.wall) {
            const dx = event.key === "ArrowLeft" ? -step : event.key === "ArrowRight" ? step : 0;
            const dy = event.key === "ArrowUp" ? step : event.key === "ArrowDown" ? -step : 0;
            // nudge() moves wall pieces along the wall (dx) and up by −dz.
            store.nudge(selected.uid, dx, -dy);
          } else {
            const dir = nudgeDirection(event.key);
            store.nudge(selected.uid, dir.x * step, dir.z * step);
          }
          return;
        }
        if (event.key.toLowerCase() === "r" && !selected.wall) {
          store.rotateBy(selected.uid, event.shiftKey ? Math.PI / 12 : -Math.PI / 12);
          return;
        }
        if (event.key === "Escape") {
          store.select(null);
          return;
        }
      }

      const preset = CAMERA_PRESETS.find((p) => p.shortcut === event.key);
      if (preset) return store.goToPreset(preset.id);

      switch (event.key.toLowerCase()) {
        case "f":
          return store.goToPreset("3d");
        case "+":
        case "=":
          return store.zoom(0.75);
        case "-":
        case "_":
          return store.zoom(1.3);
        case "w":
          return store.setWallMode(WALL_CYCLE[(WALL_CYCLE.indexOf(store.wallMode) + 1) % WALL_CYCLE.length]);
        case "d":
          return store.setShowDimensions(!store.showDimensions);
        case "p":
          return store.setPreviewing(!store.previewing);
        case "escape":
          if (store.previewing) store.setPreviewing(false);
          return;
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);
}

function PreviewOverlay() {
  const projectName = useStudioStore((state) => state.projectName);
  const room = useStudioStore((state) => state.room);
  const setPreviewing = useStudioStore((state) => state.setPreviewing);
  return (
    <>
      <button
        type="button"
        onClick={() => setPreviewing(false)}
        className="absolute right-4 top-4 z-20 flex h-10 items-center gap-2 rounded-full border border-white/70 bg-ivory/85 px-4 text-[13px] font-semibold text-ink shadow-soft backdrop-blur-xl transition-colors hover:bg-ivory"
      >
        <X aria-hidden strokeWidth={1.8} className="size-4" />
        Exit preview
        <kbd className="ml-1 hidden rounded border border-line px-1.5 text-[10px] text-stone sm:inline">Esc</kbd>
      </button>
      <div className="pointer-events-none absolute bottom-6 left-6 z-20 max-w-[80vw] md:bottom-10 md:left-10">
        <p className="eyebrow text-walnut">DreamRoom 3D · Preview</p>
        <p className="mt-2 font-display text-4xl leading-none text-ink md:text-6xl">{projectName}</p>
        <p className="mt-2 text-sm tabular-nums text-stone">
          {roomSummary(room)}
        </p>
      </div>
    </>
  );
}

/**
 * The 3D Studio application shell. Desktop: top bar, viewport, right sidebar.
 * Phones: the sidebar becomes a bottom sheet and the camera toolbar moves to
 * the top of the viewport.
 */
export function StudioApp() {
  const previewing = useStudioStore((state) => state.previewing);
  const hasSelection = useStudioStore((state) => state.selectedUid !== null);
  const desktop = useMediaQuery("(min-width: 1024px)");
  useStudioShortcuts();
  useAutosave({
    onRestored: () => useStudioStore.getState().notify("Welcome back — your last design is restored"),
    onIntent: (intent, addedUid) => {
      const store = useStudioStore.getState();
      if (intent.kind === "template") {
        store.notify(`Started from “${intent.template.name}” — undo to go back`);
      }
      if (intent.kind === "add" && addedUid) {
        const product = getFurniture(intent.furnitureId);
        store.notify(`Added ${product?.name ?? "the piece"} — drag it into place`);
      }
    },
  });

  return (
    <div className="fixed inset-0 flex flex-col overflow-hidden bg-linen text-ink">
      {!previewing && <StudioTopBar />}
      <div className="relative flex min-h-0 flex-1">
        <main
          id="main"
          aria-label="3D room viewport"
          className={`relative min-w-0 flex-1 ${!previewing && !desktop ? "mb-[calc(4.25rem+env(safe-area-inset-bottom))]" : ""}`}
        >
          <StudioViewport />
          {previewing ? (
            <PreviewOverlay />
          ) : (
            <>
              <ViewToolbar className="absolute left-1/2 top-3 z-10 -translate-x-1/2 lg:bottom-6 lg:top-auto" />
              <SelectionBar
                compact={!desktop}
                className="absolute bottom-3 left-1/2 z-10 -translate-x-1/2 lg:bottom-auto lg:top-4"
              />
              <p
                className={`pointer-events-none absolute left-4 top-4 z-10 hidden rounded-card border border-white/60 bg-ivory/75 px-3 py-2 text-[11.5px] leading-relaxed text-stone backdrop-blur-md ${hasSelection ? "" : "xl:block"}`}
              >
                Click a piece to select it · drag it to move · Shift for free placement
                <br />
                Drag the room to orbit · Right-drag to pan · Scroll to zoom · 1–5 views
              </p>
            </>
          )}
        </main>
        {!previewing && desktop && (
          <aside aria-label="Room settings" className="w-[360px] shrink-0 overflow-y-auto border-l border-line bg-ivory">
            <StudioPanels />
          </aside>
        )}
      </div>
      {!previewing && !desktop && (
        <MobileSheet>
          <StudioPanels />
        </MobileSheet>
      )}
      <QuoteDialog />
      <NewDesignDialog />
    </div>
  );
}
