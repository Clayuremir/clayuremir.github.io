import { Button } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { HeroPoster } from "./HeroPoster";
import { HeroStage } from "./HeroStage";
import { HERO_CONTROLS_SLOT } from "./constants";

const lines = ["Your Space.", "Your Style.", "Your Dream."];

/**
 * Full-screen hero. Text is server-rendered and animates with pure CSS so it
 * paints before any JavaScript; the 3D room loads behind it.
 */
export function Hero() {
  return (
    <section aria-labelledby="hero-title" className="relative isolate h-[100svh] min-h-[640px] overflow-hidden bg-linen">
      <HeroStage poster={<HeroPoster />} />

      {/* Legibility scrims (desktop: left wash; mobile: top + bottom) */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-y-0 left-0 z-[1] hidden w-[64%] bg-[linear-gradient(90deg,rgb(250_247_242/0.94)_0%,rgb(250_247_242/0.82)_38%,rgb(250_247_242/0)_100%)] md:block"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 z-[1] h-[46%] bg-[linear-gradient(180deg,rgb(250_247_242/0.92)_0%,rgb(250_247_242/0.7)_55%,rgb(250_247_242/0)_100%)] md:hidden"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 bottom-0 z-[1] h-[42%] bg-[linear-gradient(0deg,rgb(250_247_242/0.95)_0%,rgb(250_247_242/0.75)_60%,rgb(250_247_242/0)_100%)] md:hidden"
      />

      <Container className="pointer-events-none relative z-10 flex h-full flex-col justify-between pb-[calc(env(safe-area-inset-bottom)+1.75rem)] pt-24 md:justify-center md:pb-0 md:pt-20">
        <div>
          <p data-depth="14" className="eyebrow mb-5 flex animate-settle items-center gap-3 text-walnut md:mb-7">
            <span aria-hidden className="h-px w-8 bg-current opacity-60" />
            Interior design, in real time
          </p>
          <h1 id="hero-title" data-depth="7" className="font-display text-[3.25rem] leading-[0.94] tracking-[-0.02em] text-ink sm:text-display-xl">
            {lines.map((line, i) => (
              <span key={line} className="block overflow-hidden pb-[0.06em]">
                <span
                  className={`block animate-rise ${i === 2 ? "italic text-walnut" : ""}`}
                  style={{ animationDelay: `${120 + i * 110}ms` }}
                >
                  {line}
                </span>
              </span>
            ))}
          </h1>
        </div>

        <div data-depth="3" className="animate-settle md:mt-9 md:max-w-md" style={{ animationDelay: "520ms" }}>
          {/* Reserved space for the compact live controls (portalled in by HeroStage) — no layout shift. */}
          <div id={HERO_CONTROLS_SLOT} className="pointer-events-auto mb-5 h-11 sm:mb-6 lg:hidden" />
          <p className="text-body leading-relaxed text-ink/75 md:text-lead">
            Walk through beautifully designed rooms in 3D, make every piece your own, and watch the cost update as
            you go — then hand it to our designers to make it real.
          </p>
          <div className="pointer-events-auto mt-6 flex flex-wrap gap-3 md:mt-9">
            <Button href="/studio" arrow className="flex-1 px-5 sm:h-14 sm:flex-none sm:px-8 sm:text-body">
              Explore 3D Studio
            </Button>
            <Button
              href="/projects"
              variant="secondary"
              className="flex-1 bg-ivory/40 px-5 backdrop-blur-sm sm:h-14 sm:flex-none sm:px-8 sm:text-body"
            >
              View projects
            </Button>
          </div>
        </div>
      </Container>

      <div
        aria-hidden
        className="pointer-events-none absolute bottom-10 left-1/2 z-10 hidden -translate-x-1/2 flex-col items-center gap-3 md:flex"
      >
        <span className="eyebrow text-tiny text-stone">Scroll</span>
        <span className="relative h-12 w-px overflow-hidden bg-ink/15">
          <span className="absolute inset-x-0 top-0 h-1/2 animate-[scroll-cue_2.2s_var(--ease-luxe)_infinite] bg-ink/60" />
        </span>
      </div>
    </section>
  );
}
