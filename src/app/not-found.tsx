import { Logo } from "@/components/layout/Logo";
import { Button } from "@/components/ui/Button";

export default function NotFound() {
  return (
    <main id="main" className="flex min-h-dvh flex-col items-center justify-center bg-linen px-5 text-center">
      <Logo />
      <p className="eyebrow mt-16 text-oak">Error 404</p>
      <h1 className="mt-5 font-display text-display-lg text-ink">
        This room <em className="text-walnut">doesn&rsquo;t exist</em> — yet.
      </h1>
      <p className="mt-6 max-w-md text-[17px] leading-relaxed text-stone">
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
