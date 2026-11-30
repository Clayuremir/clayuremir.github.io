"use client";

import { useState } from "react";
import Image from "next/image";
import { Square } from "lucide-react";
import type { RoomType } from "@/types";
import { Dialog } from "@/components/ui/Dialog";
import { ROOM_LABELS } from "@/lib/data/catalog";
import { computeBudget } from "@/lib/calculations/budget";
import { TEMPLATES, designFromTemplate, templateImage, type DesignTemplate } from "@/lib/studio/templates";
import { formatPrice } from "@/lib/utils/format";
import { cn } from "@/lib/utils/cn";
import { useDialogStore } from "@/store/dialogStore";
import { defaultDesign, useStudioStore } from "@/store/studioStore";

const ROOMS = Object.keys(ROOM_LABELS) as RoomType[];

/** "Start a new design": a furnished template for each room type, or an empty room. Undoable. */
export function NewDesignDialog() {
  const open = useDialogStore((state) => state.dialog === "new");
  const currentType = useStudioStore((state) => state.room.type);
  const [room, setRoom] = useState<RoomType | null>(null);
  const shown = room ?? currentType;
  const close = () => {
    useDialogStore.getState().setDialog(null);
    setRoom(null);
  };

  const start = (template: DesignTemplate | null) => {
    const store = useStudioStore.getState();
    if (template) {
      store.loadDesign(designFromTemplate(template), "new");
      store.notify(`Started from “${template.name}” — undo to go back`);
    } else {
      const base = defaultDesign();
      store.loadDesign(
        { ...base, projectName: `Untitled ${ROOM_LABELS[shown].toLowerCase()}`, room: { ...store.room, type: shown }, layout: [] },
        "new",
      );
      store.notify("Empty room — add pieces from the Furniture tab");
    }
    close();
  };

  return (
    <Dialog
      open={open}
      onClose={close}
      size="lg"
      title="Start a new design"
      description="Pick a furnished starting point or an empty room. Your current design is one undo away."
    >
      <div role="tablist" aria-label="Room type" className="no-scrollbar -mx-1 mb-5 flex gap-1.5 overflow-x-auto px-1">
        {ROOMS.map((id) => (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={shown === id}
            onClick={() => setRoom(id)}
            className={cn(
              "shrink-0 rounded-full border px-3.5 py-1.5 text-[12.5px] font-semibold transition-colors",
              shown === id ? "border-ink bg-ink text-ivory" : "border-ink/12 text-ink/70 hover:border-ink/40 hover:text-ink",
            )}
          >
            {ROOM_LABELS[id]}
          </button>
        ))}
      </div>
      <ul className="grid gap-4 sm:grid-cols-3">
        {TEMPLATES.filter((template) => template.room === shown).map((template) => (
          <li key={template.id}>
            <button type="button" onClick={() => start(template)} className="group block w-full text-left">
              <span className="relative block aspect-[3/2] overflow-hidden rounded-card bg-sand">
                <Image
                  src={templateImage(template.id)}
                  alt=""
                  fill
                  sizes="(min-width: 640px) 230px, 90vw"
                  className="object-cover transition-transform duration-700 ease-luxe group-hover:scale-[1.04]"
                />
              </span>
              <span className="mt-2.5 flex items-baseline justify-between gap-2">
                <span className="text-[14px] font-semibold text-ink">{template.name}</span>
                <span className="shrink-0 text-[12px] tabular-nums text-stone">{formatPrice(computeBudget(template.design).total)}</span>
              </span>
              <span className="mt-0.5 block text-[12px] leading-relaxed text-stone">{template.summary}</span>
            </button>
          </li>
        ))}
        <li>
          <button type="button" onClick={() => start(null)} className="group block w-full text-left">
            <span className="grid aspect-[3/2] place-items-center rounded-card border border-dashed border-ink/20 bg-linen text-stone transition-colors group-hover:border-ink/50 group-hover:text-ink">
              <Square aria-hidden strokeWidth={1.3} className="size-8" />
            </span>
            <span className="mt-2.5 block text-[14px] font-semibold text-ink">Empty {ROOM_LABELS[shown].toLowerCase()}</span>
            <span className="mt-0.5 block text-[12px] leading-relaxed text-stone">Same size as now, no furniture, default finishes.</span>
          </button>
        </li>
      </ul>
    </Dialog>
  );
}
