import type { ComponentPropsWithoutRef } from "react";
import { cn } from "@/lib/utils/cn";

/** Page-width wrapper: the page width and side gutters come from the layout tokens in globals.css. */
export function Container({ className, ...props }: ComponentPropsWithoutRef<"div">) {
  return <div className={cn("mx-auto w-full max-w-page px-gutter md:px-gutter-lg", className)} {...props} />;
}
