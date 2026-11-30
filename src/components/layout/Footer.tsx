import Link from "next/link";
import { footerNav, site } from "@/lib/data/site";
import { Button } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { Logo } from "./Logo";

export function Footer() {
  return (
    <footer className="relative overflow-hidden bg-charcoal text-ivory">
      <Container className="pt-20 md:pt-28">
        <div className="grid gap-14 border-b border-ivory/10 pb-16 md:pb-20 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <Logo tone="light" />
            <p className="mt-6 max-w-sm font-display text-3xl leading-tight text-ivory/90 md:text-figure">{site.tagline}</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button href="/studio" variant="light" arrow>
                Start designing
              </Button>
              <Button href="/contact" variant="outline-light">
                Talk to a designer
              </Button>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-10 sm:grid-cols-3 lg:col-span-7 lg:pl-10">
            {footerNav.map((group) => (
              <div key={group.title}>
                <p className="eyebrow text-oat/70">{group.title}</p>
                <ul className="mt-5 space-y-3">
                  {group.links.map((link) => (
                    <li key={link.label}>
                      <Link href={link.href} className="lift-link link-underline pb-0.5 text-body text-ivory/80 transition-colors hover:text-ivory">
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
            <div className="col-span-2 sm:col-span-1">
              <p className="eyebrow text-oat/70">Studio</p>
              <address className="mt-5 space-y-3 text-body not-italic text-ivory/80">
                <p>
                  {site.address[0]}
                  <br />
                  {site.address[1]}
                </p>
                <p>
                  <a href={`mailto:${site.email}`} className="link-underline pb-0.5 [overflow-wrap:anywhere] hover:text-ivory">
                    {site.email}
                  </a>
                </p>
                <p>
                  <a href={`tel:${site.phone.replace(/[^+\d]/g, "")}`} className="link-underline pb-0.5 hover:text-ivory">
                    {site.phone}
                  </a>
                </p>
                <p className="text-ivory/60">{site.hours}</p>
              </address>
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-3 py-8 text-ui text-ivory/60 sm:flex-row sm:items-center sm:justify-between">
          <p>© {2026} DreamRoom 3D. Portfolio demonstration build.</p>
          <a href="#main" className="link-underline self-start pb-0.5 hover:text-ivory sm:self-auto">
            Back to top ↑
          </a>
        </div>
      </Container>

      {/* Decorative wordmark, drawn as SVG so it isn't read out or treated as low-contrast text. */}
      <svg
        aria-hidden
        focusable="false"
        viewBox="0 0 1000 150"
        data-depth="-16"
        // Tipped back like lettering set into the floor, drifting with the cursor.
        className="pointer-events-none block w-full origin-bottom select-none text-ivory/[0.08] [transform:perspective(700px)_rotateX(34deg)]"
      >
        <text x="500" y="146" textAnchor="middle" textLength="990" lengthAdjust="spacingAndGlyphs" fill="currentColor" fontSize="190" className="font-display">
          {site.wordmark}
        </text>
      </svg>
    </footer>
  );
}
