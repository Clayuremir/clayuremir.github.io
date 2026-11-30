import Link from "next/link";
import { cn } from "@/lib/utils/cn";

interface LogoProps {
  className?: string;
  tone?: "dark" | "light";
  onClick?: () => void;
}

/** Wordmark: serif DREAMROOM with a small sans "3D" set like a superscript. */
export function Logo({ className, tone = "dark", onClick }: LogoProps) {
  return (
    <Link
      href="/"
      onClick={onClick}
      aria-label="DreamRoom 3D — home"
      className={cn("group inline-flex items-start gap-1 leading-none", tone === "dark" ? "text-ink" : "text-ivory", className)}
    >
      <span className="font-display text-title tracking-[0.06em]">DREAMROOM</span>
      <span
        className={cn(
          "mt-0.5 rounded-full border px-1.5 py-[3px] text-micro font-bold tracking-[0.12em] transition-colors duration-300",
          tone === "dark" ? "chip-3d border-ink/25 bg-ivory group-hover:border-oak group-hover:text-oak" : "border-ivory/30",
        )}
      >
        3D
      </span>
    </Link>
  );
}
