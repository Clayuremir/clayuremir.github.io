import Link from "next/link";
import type { ComponentPropsWithoutRef, ReactNode } from "react";
import { ArrowUpRight } from "lucide-react";
import { cn } from "@/lib/utils/cn";

type Variant = "primary" | "secondary" | "ghost" | "light" | "outline-light";
type Size = "sm" | "md" | "lg";

const base =
  "group/button relative inline-flex shrink-0 items-center justify-center gap-2.5 whitespace-nowrap rounded-full font-semibold tracking-[0.01em] disabled:pointer-events-none disabled:opacity-50";

const variants: Record<Variant, string> = {
  primary: "bg-ink text-ivory hover:bg-walnut",
  secondary: "border border-ink/15 bg-ivory text-ink hover:border-ink/40",
  ghost: "text-ink transition-colors duration-300 ease-luxe",
  light: "bg-ivory text-ink hover:bg-linen",
  "outline-light": "border border-ivory/25 text-ivory hover:border-ivory/70",
};

const sizes: Record<Size, string> = {
  sm: "h-10 px-5 text-ui",
  md: "h-12 px-7 text-sm",
  lg: "h-14 px-8 text-body",
};

interface CommonProps {
  variant?: Variant;
  size?: Size;
  /** Show the trailing arrow, which nudges on hover. */
  arrow?: boolean;
  className?: string;
  children: ReactNode;
}

type LinkProps = Omit<ComponentPropsWithoutRef<typeof Link>, "href" | "className" | "children">;
type NativeButtonProps = Omit<ComponentPropsWithoutRef<"button">, "className" | "children">;

export type ButtonProps =
  | (CommonProps & LinkProps & { href: string })
  | (CommonProps & NativeButtonProps & { href?: undefined });

/**
 * Pill button that renders a Next.js link when given `href`, otherwise a
 * <button>. Every variant except ghost (a text link) is a physical key with
 * an edge underneath: it lifts on hover and presses down on click (`.btn-3d`).
 */
export function Button({ variant = "primary", size = "md", arrow, className, children, ...rest }: ButtonProps) {
  const physical = variant !== "ghost";
  const classes = cn(base, physical && "btn-3d", variants[variant], sizes[size], variant === "ghost" && "h-auto px-0", className);
  const depth = physical ? { "data-variant": variant } : {};

  const inner = (
    <>
      <span className={cn("inline-flex items-center gap-2", variant === "ghost" && "link-underline pb-0.5")}>{children}</span>
      {arrow && (
        <ArrowUpRight
          aria-hidden
          strokeWidth={1.5}
          className="size-4 transition-transform duration-300 ease-luxe group-hover/button:translate-x-0.5 group-hover/button:-translate-y-0.5"
        />
      )}
    </>
  );

  if (typeof rest.href === "string") {
    const { href, ...linkRest } = rest as LinkProps & { href: string };
    return (
      <Link href={href} className={classes} {...depth} {...linkRest}>
        {inner}
      </Link>
    );
  }

  const { type = "button", ...buttonRest } = rest as NativeButtonProps;
  return (
    <button type={type} className={classes} {...depth} {...buttonRest}>
      {inner}
    </button>
  );
}
