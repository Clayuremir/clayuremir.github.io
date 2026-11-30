"use client";

import { Box, Eye, Map as MapIcon, PanelLeft, RectangleHorizontal, ZoomIn, ZoomOut, type LucideIcon } from "lucide-react";
import type { CameraPresetId } from "@/types";
import { CAMERA_PRESETS } from "@/lib/studio/cameraPresets";
import { useStudioStore } from "@/store/studioStore";
import { cn } from "@/lib/utils/cn";

const icons: Record<CameraPresetId, LucideIcon> = {
  "3d": Box,
  front: RectangleHorizontal,
  side: PanelLeft,
  top: MapIcon,
  eye: Eye,
};

/** Floating camera toolbar: view presets and zoom. */
export function ViewToolbar({ className }: { className?: string }) {
  const activePreset = useStudioStore((state) => state.activePreset);
  const goToPreset = useStudioStore((state) => state.goToPreset);
  const zoom = useStudioStore((state) => state.zoom);

  return (
    <div
      role="toolbar"
      aria-label="Camera views"
      className={cn(
        "flex items-center gap-0.5 rounded-full border border-white/70 bg-ivory/85 p-1 shadow-soft backdrop-blur-xl",
        className,
      )}
    >
      {CAMERA_PRESETS.map(({ id, label, shortcut }) => {
        const Icon = icons[id];
        const active = activePreset === id;
        return (
          <button
            key={id}
            type="button"
            onClick={() => goToPreset(id)}
            aria-pressed={active}
            aria-label={label}
            title={`${label} (${shortcut})`}
            className={cn(
              "flex h-9 items-center gap-2 whitespace-nowrap rounded-full px-2.5 text-[12.5px] font-semibold transition-colors duration-300 xl:px-3.5",
              active ? "bg-ink text-ivory" : "text-ink/75 hover:bg-sand hover:text-ink",
            )}
          >
            <Icon aria-hidden strokeWidth={1.6} className="size-4" />
            <span className="hidden xl:inline">{label}</span>
          </button>
        );
      })}
      <span aria-hidden className="mx-1 h-5 w-px bg-line" />
      <button
        type="button"
        onClick={() => zoom(1.3)}
        aria-label="Zoom out"
        title="Zoom out (−)"
        className="grid size-9 place-items-center rounded-full text-ink/75 transition-colors hover:bg-sand hover:text-ink"
      >
        <ZoomOut aria-hidden strokeWidth={1.6} className="size-4" />
      </button>
      <button
        type="button"
        onClick={() => zoom(0.75)}
        aria-label="Zoom in"
        title="Zoom in (+)"
        className="grid size-9 place-items-center rounded-full text-ink/75 transition-colors hover:bg-sand hover:text-ink"
      >
        <ZoomIn aria-hidden strokeWidth={1.6} className="size-4" />
      </button>
    </div>
  );
}
