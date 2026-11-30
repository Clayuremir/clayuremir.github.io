import type { ReactNode } from "react";
import { cn } from "@/lib/utils/cn";

interface SectionHeadingProps {
  eyebrow: string;
  title: ReactNode;
  description?: ReactNode;
  /** Optional element (usually a text link) aligned to the right on desktop. */
  action?: ReactNode;
  align?: "left" | "center";
  tone?: "dark" | "light";
  className?: string;
  as?: "h1" | "h2";
}

export function SectionHeading({
  eyebrow,
  title,
  description,
  action,
  align = "left",
  tone = "dark",
  className,
  as: Heading = "h2",
}: SectionHeadingProps) {
  const centered = align === "center";
  return (
    <div
      className={cn(
        "flex flex-col gap-8 md:flex-row md:items-end md:justify-between",
        centered && "items-center text-center md:flex-col md:items-center",
        className,
      )}
    >
      <div className={cn("max-w-2xl", centered && "mx-auto")}>
        <p data-depth="12" className={cn("eyebrow mb-5 flex items-center gap-3", tone === "dark" ? "text-oak" : "text-oat", centered && "justify-center")}>
          <span aria-hidden className="h-px w-8 bg-current opacity-60" />
          {eyebrow}
        </p>
        <Heading data-depth="6" className={cn("font-display text-display-lg", tone === "dark" ? "text-ink" : "text-ivory")}>
          {title}
        </Heading>
        {description && (
          <p className={cn("mt-6 max-w-xl text-lead leading-relaxed", tone === "dark" ? "text-stone" : "text-ivory/70", centered && "mx-auto")}>
            {description}
          </p>
        )}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}
