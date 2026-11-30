"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { AnimatePresence, LazyMotion, MotionConfig, m } from "motion/react";
import { primaryNav, site } from "@/lib/data/site";
import { loadMotionFeatures } from "@/lib/motion/lazyFeatures";
import { cn } from "@/lib/utils/cn";
import { Button } from "@/components/ui/Button";
import { getLenis } from "./SmoothScroll";

interface MobileMenuProps {
  open: boolean;
  onClose: () => void;
  isActive: (href: string) => boolean;
}

const ease = [0.22, 1, 0.36, 1] as const;
const links = [{ label: "Home", href: "/" }, ...primaryNav, { label: "Contact", href: "/contact" }];

/**
 * Full-screen menu for < lg screens (Motion: clip-path wipe, staggered links,
 * exit animation). Locks page scroll while open. Motion's animation features
 * load lazily, so the menu adds almost nothing to the startup bundle.
 */
export function MobileMenu({ open, onClose, isActive }: MobileMenuProps) {
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const root = document.documentElement;
    const lenis = getLenis();
    lenis?.stop();
    root.style.overflow = "hidden";

    const onKey = (event: KeyboardEvent) => event.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    panelRef.current?.querySelector<HTMLElement>("a")?.focus({ preventScroll: true });

    return () => {
      lenis?.start();
      root.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [open, onClose]);

  return (
    <MotionConfig reducedMotion="user">
      <LazyMotion features={loadMotionFeatures} strict>
        <AnimatePresence>
          {open && (
            <m.div
              id="mobile-menu"
              ref={panelRef}
              role="dialog"
              aria-modal="true"
              aria-label="Site menu"
              initial={{ clipPath: "inset(0 0 100% 0)" }}
              animate={{ clipPath: "inset(0 0 0% 0)" }}
              exit={{ clipPath: "inset(0 0 100% 0)" }}
              transition={{ duration: 0.7, ease }}
              className="fixed inset-0 z-40 flex flex-col bg-ivory px-5 pb-8 pt-24 md:px-10 lg:hidden"
            >
              <nav aria-label="Mobile" className="flex-1">
                <ul className="flex flex-col">
                  {links.map((link, index) => (
                    <m.li
                      key={link.href + link.label}
                      initial={{ opacity: 0, y: 24 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.8, ease, delay: 0.15 + index * 0.05 }}
                      className="border-b border-line"
                    >
                      <Link
                        href={link.href}
                        onClick={onClose}
                        aria-current={(link.href === "/" ? false : isActive(link.href)) ? "page" : undefined}
                        className="group flex items-baseline justify-between py-4"
                      >
                        <span
                          className={cn(
                            "font-display text-title-xl leading-none transition-colors duration-300 sm:text-5xl",
                            link.href !== "/" && isActive(link.href) ? "text-oak" : "text-ink group-hover:text-oak",
                          )}
                        >
                          {link.label}
                        </span>
                        <span className="text-xs font-medium tabular-nums text-stone">{String(index + 1).padStart(2, "0")}</span>
                      </Link>
                    </m.li>
                  ))}
                </ul>
              </nav>

              <m.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.8, ease, delay: 0.5 }}
                className="mt-8 flex flex-col gap-6"
              >
                <div className="flex flex-col gap-3 sm:flex-row">
                  <Button href="/studio" arrow onClick={onClose} className="w-full sm:w-auto">
                    Open the 3D Studio
                  </Button>
                  <Button href="/contact" variant="secondary" onClick={onClose} className="w-full sm:w-auto">
                    Book a consultation
                  </Button>
                </div>
                <div className="flex flex-wrap gap-x-6 gap-y-1 text-sm text-stone">
                  <a href={`mailto:${site.email}`} className="link-underline">
                    {site.email}
                  </a>
                  <span>{site.hours}</span>
                </div>
              </m.div>
            </m.div>
          )}
        </AnimatePresence>
      </LazyMotion>
    </MotionConfig>
  );
}
