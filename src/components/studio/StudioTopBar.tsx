"use client";

import { useEffect, useId, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Camera,
  Check,
  Download,
  FilePlus2,
  FolderOpen,
  MoreHorizontal,
  Play,
  ReceiptText,
  Redo2,
  RotateCcw,
  Undo2,
  type LucideIcon,
} from "lucide-react";
import { Logo } from "@/components/layout/Logo";
import { roomSummary } from "@/lib/studio/summary";
import { downloadSnapshot } from "@/lib/studio/snapshot";
import { downloadDesignFile, readDesignFile } from "@/lib/studio/persistence";
import { DEFAULT_PROJECT_NAME, designOf, useStudioStore } from "@/store/studioStore";
import { useDialogStore } from "@/store/dialogStore";
import { useAnimatedNumber, useBudget } from "@/lib/studio/useBudget";
import { formatPrice } from "@/lib/utils/format";
import { cn } from "@/lib/utils/cn";
import { useMediaQuery } from "@/lib/utils/useMediaQuery";
import { IconButton } from "./controls";

/** Always-visible live estimate; opens the Budget panel. */
function EstimateChip() {
  const budget = useBudget();
  const total = useAnimatedNumber(budget.total);
  const open = () => {
    const store = useStudioStore.getState();
    store.select(null);
    store.setPanel("budget");
    store.setSheetOpen(true);
  };
  return (
    <button
      type="button"
      onClick={open}
      title="Open the budget"
      className="hidden h-10 items-center gap-2 rounded-full border border-ink/12 px-3.5 text-left transition-colors hover:border-ink md:flex"
    >
      <span className="eyebrow text-[9.5px] text-stone">Estimate</span>
      <span className="font-display text-[19px] leading-none tabular-nums text-ink">{formatPrice(total)}</span>
    </button>
  );
}

/** Undo / redo, labelled with what they will change. */
function HistoryButtons() {
  const undoLabel = useStudioStore((state) => state.past.at(-1)?.label ?? null);
  const redoLabel = useStudioStore((state) => state.future[0]?.label ?? null);
  const undo = useStudioStore((state) => state.undo);
  const redo = useStudioStore((state) => state.redo);
  return (
    <div className="flex items-center">
      <IconButton label={undoLabel ? `Undo: ${undoLabel} (Ctrl+Z)` : "Nothing to undo"} onClick={undo} disabled={!undoLabel}>
        <Undo2 aria-hidden strokeWidth={1.6} className="size-[18px]" />
      </IconButton>
      <IconButton label={redoLabel ? `Redo: ${redoLabel} (Ctrl+Shift+Z)` : "Nothing to redo"} onClick={redo} disabled={!redoLabel}>
        <Redo2 aria-hidden strokeWidth={1.6} className="size-[18px]" />
      </IconButton>
    </div>
  );
}

interface MenuAction {
  label: string;
  Icon: LucideIcon;
  run: () => void;
}

/** "More" menu: whatever doesn't fit in the bar, design files, new design. */
function MoreMenu({ announce, extras }: { announce: (message: string) => void; extras: MenuAction[] }) {
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const fileInputId = useId();

  useEffect(() => {
    if (!open) return;
    const onDown = (event: PointerEvent) => {
      if (!root.current?.contains(event.target as Node)) setOpen(false);
    };
    const onKey = (event: KeyboardEvent) => event.key === "Escape" && setOpen(false);
    window.addEventListener("pointerdown", onDown);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const actions: MenuAction[] = [
    ...extras,
    {
      label: "Download design file",
      Icon: Download,
      run: () => {
        downloadDesignFile(designOf(useStudioStore.getState()));
        announce("Design file downloaded");
      },
    },
    {
      label: "Start a new design…",
      Icon: FilePlus2,
      run: () => useDialogStore.getState().setDialog("new"),
    },
  ];

  const itemClass =
    "flex w-full items-center gap-3 rounded-[3px] px-3 py-2.5 text-left text-[13px] font-medium text-ink transition-colors hover:bg-sand";

  return (
    <div ref={root} className="relative">
      <IconButton label="More" onClick={() => setOpen((value) => !value)} pressed={open}>
        <MoreHorizontal aria-hidden strokeWidth={1.6} className="size-[18px]" />
      </IconButton>
      {open && (
        <div role="menu" className="absolute right-0 top-12 z-40 w-64 rounded-card border border-line bg-ivory p-1.5 shadow-lift">
          {actions.map(({ label, Icon, run }) => (
            <button
              key={label}
              type="button"
              role="menuitem"
              onClick={() => {
                setOpen(false);
                run();
              }}
              className={itemClass}
            >
              <Icon aria-hidden strokeWidth={1.6} className="size-4 text-stone" />
              {label}
            </button>
          ))}
          <button
            type="button"
            role="menuitem"
            onClick={() => {
              setOpen(false);
              // Opens the native file picker (the input lives outside the menu, so it survives the menu closing).
              (document.getElementById(fileInputId) as HTMLInputElement | null)?.click();
            }}
            className={itemClass}
          >
            <FolderOpen aria-hidden strokeWidth={1.6} className="size-4 text-stone" />
            Open design file…
          </button>
        </div>
      )}
      <input
        id={fileInputId}
        type="file"
        accept=".json,application/json"
        className="hidden"
        onChange={async (event) => {
          const file = event.target.files?.[0];
          event.target.value = "";
          if (!file) return;
          try {
            const design = await readDesignFile(file);
            useStudioStore.getState().loadDesign(design, "open");
            announce(`Opened ${design.projectName}`);
          } catch (error) {
            announce(error instanceof Error ? error.message : "Couldn't open that file");
          }
        }}
      />
    </div>
  );
}

/** The design autosaves on this device after every change. */
function SaveStatus() {
  const saveState = useStudioStore((state) => state.saveState);
  if (saveState === "unavailable") return <span className="hidden shrink-0 text-[#8c3b2a] md:inline">· Not saved (storage blocked)</span>;
  if (saveState !== "saved") return null;
  return (
    <span className="hidden shrink-0 items-center gap-1 text-[#4f6a46] md:flex">
      · <Check aria-hidden strokeWidth={2} className="size-3" /> Saved on this device
    </span>
  );
}

/** Studio header: back to site, project name, history, estimate, view tools, files and the quote request. */
export function StudioTopBar() {
  const projectName = useStudioStore((state) => state.projectName);
  const setProjectName = useStudioStore((state) => state.setProjectName);
  const room = useStudioStore((state) => state.room);
  const reset = useStudioStore((state) => state.reset);
  const setPreviewing = useStudioStore((state) => state.setPreviewing);
  const notice = useStudioStore((state) => state.notice);
  const announce = useStudioStore((state) => state.notify);
  const phone = useMediaQuery("(max-width: 639px)");
  const belowMd = useMediaQuery("(max-width: 767px)");
  const belowLg = useMediaQuery("(max-width: 1023px)");
  const [visibleNotice, setVisibleNotice] = useState<number | null>(null);

  // Show each notice for a few seconds.
  useEffect(() => {
    if (!notice) return;
    const show = window.setTimeout(() => setVisibleNotice(notice.id), 0);
    const hide = window.setTimeout(() => setVisibleNotice((id) => (id === notice.id ? null : id)), 3000);
    return () => {
      window.clearTimeout(show);
      window.clearTimeout(hide);
    };
  }, [notice]);
  const flash = notice && visibleNotice === notice.id ? notice.text : null;
  const saveImage = () => announce(downloadSnapshot(projectName) ? "Image saved" : "Still loading — try again");
  const resetRoom = () => {
    reset();
    announce("Room reset — undo to go back");
  };
  const openQuote = () => useDialogStore.getState().setDialog("quote");

  // What doesn't fit in the bar at this width moves into the ⋯ menu.
  const extras: MenuAction[] = [
    ...(belowMd ? [{ label: "Preview", Icon: Play, run: () => setPreviewing(true) }] : []),
    ...(belowLg
      ? [
          { label: "Save image of this view", Icon: Camera, run: saveImage },
          { label: "Reset room", Icon: RotateCcw, run: resetRoom },
        ]
      : []),
  ];

  return (
    <header className="relative z-20 flex h-14 shrink-0 items-center gap-1.5 border-b border-line bg-ivory px-2 md:gap-2.5 md:px-4">
      <Link
        href="/"
        aria-label="Back to the DreamRoom site"
        title="Back to site"
        className="grid size-10 shrink-0 place-items-center rounded-full text-ink transition-colors hover:bg-sand"
      >
        <ArrowLeft aria-hidden strokeWidth={1.6} className="size-[18px]" />
      </Link>
      <Logo className="hidden shrink-0 lg:inline-flex [&>span:first-child]:text-[21px]" />
      <span aria-hidden className="mx-1 hidden h-6 w-px bg-line lg:block" />

      <div className="min-w-0 flex-1">
        <input
          aria-label="Project name"
          value={projectName}
          maxLength={60}
          onChange={(event) => setProjectName(event.target.value)}
          onBlur={(event) => !event.target.value.trim() && setProjectName(DEFAULT_PROJECT_NAME)}
          className="w-full max-w-[320px] truncate rounded-sm bg-transparent font-display text-[19px] leading-tight text-ink outline-none transition-colors hover:bg-sand/50 focus:bg-sand/60 md:text-[21px]"
        />
        <p className="flex items-center gap-1.5 truncate text-[11px] tabular-nums text-stone">
          <span className="truncate">
            {roomSummary(room)}
          </span>
          <SaveStatus />
        </p>
      </div>

      <p role="status" aria-live="polite" className={cn("hidden max-w-[240px] truncate text-xs font-medium text-walnut xl:block", !flash && "sr-only")}>
        {flash}
      </p>
      <HistoryButtons />
      <span aria-hidden className="hidden h-6 w-px bg-line md:block" />
      <EstimateChip />
      <div className="hidden items-center lg:flex">
        <IconButton label="Reset room (undoable)" onClick={resetRoom}>
          <RotateCcw aria-hidden strokeWidth={1.6} className="size-[18px]" />
        </IconButton>
        <IconButton label="Save image of this view" onClick={saveImage}>
          <Camera aria-hidden strokeWidth={1.6} className="size-[18px]" />
        </IconButton>
      </div>
      <div className="hidden md:flex">
        <IconButton label="Preview (P)" onClick={() => setPreviewing(true)}>
          <Play aria-hidden strokeWidth={1.6} className="size-[17px]" />
        </IconButton>
      </div>
      <MoreMenu announce={announce} extras={extras} />
      <button
        type="button"
        onClick={openQuote}
        title="Request a quotation for this design"
        aria-label={phone ? "Get a quote" : undefined}
        className="ml-0.5 flex h-10 shrink-0 items-center gap-2 rounded-full bg-ink px-3 text-[13px] font-semibold text-ivory transition-colors hover:bg-walnut sm:px-4"
      >
        <ReceiptText aria-hidden strokeWidth={1.7} className="size-4" />
        <span className="hidden sm:inline">Get a quote</span>
      </button>

      {/* Below xl, announcements float under the bar. */}
      {flash && (
        <p className="pointer-events-none absolute left-1/2 top-[calc(100%+0.5rem)] z-30 max-w-[calc(100vw-2rem)] -translate-x-1/2 truncate whitespace-nowrap rounded-full bg-ink px-3.5 py-1.5 text-xs font-medium text-ivory shadow-soft xl:hidden">
          {flash}
        </p>
      )}
    </header>
  );
}
