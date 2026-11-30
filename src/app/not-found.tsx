import { PointerParallax } from "@/components/layout/PointerParallax";
import { Logo } from "@/components/layout/Logo";
import { Button } from "@/components/ui/Button";

export default function NotFound() {
  return (
    <main id="main" className="flex min-h-dvh flex-col items-center justify-center bg-linen px-5 text-center">
      {/* Outside the site layout, so it brings its own cursor parallax. */}
      <PointerParallax />
      <Logo />
      <p data-depth="16" className="eyebrow mt-16 animate-settle text-oak">
        Error 404
      </p>
      <h1 data-depth="8" className="mt-5 animate-settle font-display text-display-lg text-ink" style={{ animationDelay: "80ms" }}>
        This room <em className="text-walnut">doesn&rsquo;t exist</em> — yet.
      </h1>
      <p data-depth="3" className="mt-6 max-w-md animate-settle text-lead leading-relaxed text-stone" style={{ animationDelay: "160ms" }}>
        The page you were looking for has moved or was never built. Let&rsquo;s take you somewhere comfortable.
      </p>
      <div className="mt-10 flex flex-wrap justify-center gap-3">
        <Button href="/" arrow>
          Back to home
        </Button>
        <Button href="/studio" variant="secondary">
          Open the studio
        </Button>
      </div>
    </main>
  );
}
