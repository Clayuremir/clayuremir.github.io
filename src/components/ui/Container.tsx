import type { ComponentPropsWithoutRef } from "react";
import { cn } from "@/lib/utils/cn";

/** Page-width wrapper: 1320px max, 20px gutters on mobile, 40px from md. */
export function Container({ className, ...props }: ComponentPropsWithoutRef<"div">) {
  return <div className={cn("mx-auto w-full max-w-[1400px] px-5 md:px-10", className)} {...props} />;
}
