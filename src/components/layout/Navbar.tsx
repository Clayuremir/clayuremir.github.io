"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { primaryNav } from "@/lib/data/site";
import { cn } from "@/lib/utils/cn";
import { Button } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { Logo } from "./Logo";
// The menu (and Motion, which animates it) loads on first use — not in every page's startup bundle.
const loadMobileMenu = () => import("./MobileMenu");
const MobileMenu = dynamic(() => loadMobileMenu().then((module) => module.MobileMenu), { ssr: false });

/**
 * Fixed top navigation. Transparent at the top of the page, turns into a
 * blurred ivory bar once scrolled, and tucks away while scrolling down.
 */
export function Navbar() {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  // Mounted from the first open on, so the close animation can play afterwards.
  const [menuUsed, setMenuUsed] = useState(false);
  const lastY = useRef(0);

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      const delta = y - lastY.current;
      setScrolled(y > 16);
      // Tuck away while travelling down past the fold, return on any upward scroll.
      if (y <= 320) setHidden(false);
      else if (delta > 4) setHidden(true);
      else if (delta < -4) setHidden(false);
      lastY.current = y;
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const closeMenu = useCallback(() => setMenuOpen(false), []);
  const isActive = (href: string) => pathname === href || pathname.startsWith(`${href}/`);

  return (
    <>
      <header
        className={cn(
          "fixed inset-x-0 top-0 z-50 transition-[transform,background-color,border-color] duration-500 ease-luxe",
          scrolled ? "glass border-b border-white/60" : "border-b border-transparent",
          hidden && !menuOpen && "-translate-y-full",
        )}
      >
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-full focus:bg-ink focus:px-4 focus:py-2 focus:text-sm focus:text-ivory"
        >
          Skip to content
        </a>
        <Container className="flex h-header items-center justify-between gap-6 md:h-header-lg">
          <Logo onClick={closeMenu} />

          <nav aria-label="Primary" className="hidden lg:block">
            <ul className="flex items-center gap-9">
              {primaryNav.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    aria-current={isActive(link.href) ? "page" : undefined}
                    className={cn(
                      "lift-link link-underline pb-0.5 text-ui font-medium tracking-[0.01em] transition-colors duration-300",
                      isActive(link.href) ? "bg-[length:100%_1px] text-ink" : "text-ink/70 hover:text-ink",
                    )}
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div className="flex items-center gap-3 md:gap-6">
            <Link
              href="/contact"
              className="lift-link link-underline hidden shrink-0 whitespace-nowrap pb-0.5 text-ui font-medium text-ink/70 transition-colors hover:text-ink xl:inline"
            >
              Book a consultation
            </Link>
            <Button href="/studio" size="sm" arrow className="hidden sm:inline-flex">
              Open Studio
            </Button>
            <button
              type="button"
              onClick={() => {
                setMenuUsed(true);
                setMenuOpen((open) => !open);
              }}
              // Start fetching the menu as soon as a tap or click looks likely.
              onPointerEnter={() => void loadMobileMenu()}
              onTouchStart={() => void loadMobileMenu()}
              onFocus={() => void loadMobileMenu()}
              aria-expanded={menuOpen}
              aria-controls="mobile-menu"
              aria-label={menuOpen ? "Close menu" : "Open menu"}
              className="relative -mr-2 grid size-11 place-items-center rounded-full lg:hidden"
            >
              <span
                aria-hidden
                className={cn(
                  "absolute h-px w-6 bg-ink transition-transform duration-500 ease-luxe",
                  menuOpen ? "rotate-45" : "-translate-y-[4px]",
                )}
              />
              <span
                aria-hidden
                className={cn(
                  "absolute h-px w-6 bg-ink transition-transform duration-500 ease-luxe",
                  menuOpen ? "-rotate-45" : "translate-y-[4px]",
                )}
              />
            </button>
          </div>
        </Container>
      </header>

      {menuUsed && <MobileMenu open={menuOpen} onClose={closeMenu} isActive={isActive} />}
    </>
  );
}
