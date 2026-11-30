import type { ReactNode } from "react";
import { Container } from "./Container";

interface PageIntroProps {
  eyebrow: string;
  title: ReactNode;
  description?: ReactNode;
  children?: ReactNode;
}

/** Top-of-page header for inner pages: sits below the fixed navbar. */
export function PageIntro({ eyebrow, title, description, children }: PageIntroProps) {
  return (
    <header className="bg-linen pb-16 pt-36 md:pb-24 md:pt-48">
      <Container>
        <p className="eyebrow mb-6 flex animate-settle items-center gap-3 text-oak">
          <span aria-hidden className="h-px w-8 bg-current opacity-60" />
          {eyebrow}
        </p>
        <h1 className="max-w-4xl animate-settle font-display text-display-xl text-ink" style={{ animationDelay: "80ms" }}>
          {title}
        </h1>
        {description && (
          <p
            className="mt-8 max-w-xl animate-settle text-[17px] leading-relaxed text-stone md:text-lg"
            style={{ animationDelay: "180ms" }}
          >
            {description}
          </p>
        )}
        {children}
      </Container>
    </header>
  );
}
