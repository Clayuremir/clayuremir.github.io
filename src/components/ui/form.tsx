"use client";

import { useId, type ComponentPropsWithRef, type ReactNode } from "react";
import { AlertCircle, CheckCircle2 } from "lucide-react";
import { cn } from "@/lib/utils/cn";

/**
 * Form fields for React Hook Form: spread `register("field")` into them.
 * Each field wires its label, hint and error to the input for screen readers.
 */

const control =
  "w-full rounded-[3px] border bg-ivory px-3.5 text-[14px] text-ink outline-none transition-colors placeholder:text-stone/70 focus:border-ink";

interface FieldShellProps {
  id: string;
  label: string;
  optional?: boolean;
  hint?: ReactNode;
  error?: string;
  children: ReactNode;
  className?: string;
}

function FieldShell({ id, label, optional, hint, error, children, className }: FieldShellProps) {
  return (
    <div className={cn("space-y-1.5", className)}>
      <label htmlFor={id} className="flex items-baseline justify-between text-[13px] font-medium text-ink">
        {label}
        {optional && <span className="text-[11px] font-normal text-stone">Optional</span>}
      </label>
      {children}
      {error ? (
        <p id={`${id}-error`} className="flex items-center gap-1.5 text-[12px] text-[#8c3b2a]">
          <AlertCircle aria-hidden strokeWidth={1.8} className="size-3.5 shrink-0" />
          {error}
        </p>
      ) : (
        hint && (
          <p id={`${id}-hint`} className="text-[12px] text-stone">
            {hint}
          </p>
        )
      )}
    </div>
  );
}

const describedBy = (id: string, error?: string, hint?: ReactNode) =>
  error ? `${id}-error` : hint ? `${id}-hint` : undefined;

type FieldProps<T extends "input" | "textarea" | "select"> = Omit<ComponentPropsWithRef<T>, "className"> & {
  label: string;
  optional?: boolean;
  hint?: ReactNode;
  error?: string;
  className?: string;
};

export function TextField({ label, optional, hint, error, className, ...input }: FieldProps<"input">) {
  const id = useId();
  return (
    <FieldShell id={id} label={label} optional={optional} hint={hint} error={error} className={className}>
      <input
        id={id}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy(id, error, hint)}
        className={cn(control, "h-11", error ? "border-[#8c3b2a]" : "border-ink/15")}
        {...input}
      />
    </FieldShell>
  );
}

export function TextAreaField({ label, optional, hint, error, className, ...input }: FieldProps<"textarea">) {
  const id = useId();
  return (
    <FieldShell id={id} label={label} optional={optional} hint={hint} error={error} className={className}>
      <textarea
        id={id}
        rows={4}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy(id, error, hint)}
        className={cn(control, "resize-y py-3 leading-relaxed", error ? "border-[#8c3b2a]" : "border-ink/15")}
        {...input}
      />
    </FieldShell>
  );
}

export function SelectField({
  label,
  optional,
  hint,
  error,
  className,
  options,
  placeholder,
  ...select
}: FieldProps<"select"> & { options: readonly { value: string; label: string }[]; placeholder?: string }) {
  const id = useId();
  return (
    <FieldShell id={id} label={label} optional={optional} hint={hint} error={error} className={className}>
      <select
        id={id}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy(id, error, hint)}
        className={cn(control, "h-11 cursor-pointer appearance-none bg-[length:16px] bg-[right_0.9rem_center] bg-no-repeat pr-10", error ? "border-[#8c3b2a]" : "border-ink/15")}
        style={{
          backgroundImage:
            "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%237a7067' stroke-width='1.6'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E\")",
        }}
        {...select}
      >
        {placeholder && (
          <option value="" disabled>
            {placeholder}
          </option>
        )}
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </FieldShell>
  );
}

export function CheckboxField({ label, error, className, ...input }: Omit<FieldProps<"input">, "optional" | "hint" | "label"> & { label: ReactNode }) {
  const id = useId();
  return (
    <div className={cn("space-y-1.5", className)}>
      <label htmlFor={id} className="flex cursor-pointer items-start gap-3 text-[13px] leading-relaxed text-stone">
        <input
          id={id}
          type="checkbox"
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? `${id}-error` : undefined}
          className="mt-0.5 size-4 shrink-0 cursor-pointer accent-ink"
          {...input}
        />
        <span>{label}</span>
      </label>
      {error && (
        <p id={`${id}-error`} className="flex items-center gap-1.5 pl-7 text-[12px] text-[#8c3b2a]">
          <AlertCircle aria-hidden strokeWidth={1.8} className="size-3.5 shrink-0" />
          {error}
        </p>
      )}
    </div>
  );
}

/** Hidden field bots fill in and people never see. */
export function Honeypot(props: Omit<ComponentPropsWithRef<"input">, "type" | "className">) {
  return (
    <div aria-hidden className="absolute -left-[9999px] h-px w-px overflow-hidden">
      <label>
        Leave this empty
        <input type="text" tabIndex={-1} autoComplete="off" {...props} />
      </label>
    </div>
  );
}

/** Inline result message under a form. */
export function FormAlert({ tone, children }: { tone: "error" | "success" | "info"; children: ReactNode }) {
  const Icon = tone === "success" ? CheckCircle2 : AlertCircle;
  return (
    <div
      role={tone === "error" ? "alert" : "status"}
      className={cn(
        "flex items-start gap-2.5 rounded-[3px] border px-3.5 py-3 text-[13px] leading-relaxed",
        tone === "error" && "border-[#8c3b2a]/30 bg-[#8c3b2a]/[0.06] text-[#6e2e21]",
        tone === "success" && "border-[#4f6a46]/30 bg-[#4f6a46]/[0.07] text-[#3c5236]",
        tone === "info" && "border-line bg-linen text-stone",
      )}
    >
      <Icon aria-hidden strokeWidth={1.8} className="mt-0.5 size-4 shrink-0" />
      <div className="min-w-0">{children}</div>
    </div>
  );
}
