"use client";

import { useEffect } from "react";
import { Button } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";

/** Unexpected runtime error on a marketing page: say so plainly and offer a way on. */
export default function SiteError({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <section className="bg-linen pb-24 pt-36 md:pt-48">
      <Container className="max-w-2xl">
        <p className="eyebrow text-oak">Something went wrong</p>
        <h1 className="mt-5 font-display text-display-lg text-ink">This page didn&rsquo;t load properly.</h1>
        <p className="mt-6 text-[17px] leading-relaxed text-stone">
          It&rsquo;s on our side, not yours. Try again — or head to the 3D studio, where your design is saved on this device.
        </p>
        <div className="mt-10 flex flex-wrap gap-3">
          <Button onClick={() => retry()}>Try again</Button>
          <Button href="/studio" variant="secondary" arrow>
            Open the 3D studio
          </Button>
        </div>
      </Container>
    </section>
  );
}
