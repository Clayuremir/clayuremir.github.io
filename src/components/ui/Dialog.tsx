"use client";

import { useEffect, useId, useRef, type ReactNode } from "react";
import { X } from "lucide-react";
import { cn } from "@/lib/utils/cn";

interface DialogProps {
  open: boolean;
  onClose: () => void;
  title: ReactNode;
  description?: ReactNode;
  children: ReactNode;
  /** Max width of the panel. */
  size?: "sm" | "md" | "lg";
  className?: string;
}

const widths = { sm: "max-w-[420px]", md: "max-w-[520px]", lg: "max-w-[760px]" };

/**
 * Modal dialog on the native <dialog> element: focus is trapped and restored
 * by the browser, Esc closes it, and it renders in the top layer above the
 * 3D canvas. Clicking the backdrop closes it too.
 */
export function Dialog({ open, onClose, title, description, children, size = "md", className }: DialogProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const descriptionId = useId();

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      aria-describedby={description ? descriptionId : undefined}
      onClose={onClose}
      onClick={(event) => {
        // The panel fills the dialog box, so a click on the <dialog> itself is the backdrop.
        if (event.target === ref.current) onClose();
      }}
      className={cn(
        "m-auto max-h-[min(92dvh,860px)] w-[calc(100%-2rem)] overflow-visible bg-transparent p-0 text-ink",
        "backdrop:bg-ink/35 backdrop:backdrop-blur-[3px] open:animate-[dialog-in_0.5s_var(--ease-luxe)_both]",
        widths[size],
      )}
    >
      {open && (
        <div className={cn("max-h-[min(92dvh,860px)] overflow-y-auto rounded-card border border-line bg-ivory shadow-lift [box-shadow:inset_0_1px_0_rgb(255_255_255/0.8),var(--shadow-lift)]", className)}>
          <header className="sticky top-0 z-10 flex items-start justify-between gap-4 border-b border-line bg-ivory/95 px-6 pb-4 pt-5 backdrop-blur">
            <div className="min-w-0">
              <h2 id={titleId} className="font-display text-title leading-tight text-ink">
                {title}
              </h2>
              {description && (
                <p id={descriptionId} className="mt-1 text-ui leading-relaxed text-stone">
                  {description}
                </p>
              )}
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close"
              className="-mr-2 grid size-9 shrink-0 place-items-center rounded-full text-ink transition-colors hover:bg-sand"
            >
              <X aria-hidden strokeWidth={1.6} className="size-[18px]" />
            </button>
          </header>
          <div className="px-6 pb-6 pt-5">{children}</div>
        </div>
      )}
    </dialog>
  );
}
