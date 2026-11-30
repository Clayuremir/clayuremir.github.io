"use client";

import { useId, type ReactNode } from "react";
import { cn } from "@/lib/utils/cn";

/* ───────────── Panel section ───────────── */

export function PanelSection({ title, children, aside }: { title: string; children: ReactNode; aside?: ReactNode }) {
  return (
    <section className="border-b border-line px-5 py-6 last:border-b-0">
      <div className="mb-4 flex items-center justify-between gap-3">
        <h2 className="eyebrow text-stone">{title}</h2>
        {aside}
      </div>
      {children}
    </section>
  );
}

/* ───────────── Range slider with a live value ───────────── */

interface RangeFieldProps {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  unit?: string;
  decimals?: number;
  onChange: (value: number) => void;
}

export function RangeField({ label, value, min, max, step, unit = "m", decimals = 1, onChange }: RangeFieldProps) {
  const id = useId();
  const percent = ((value - min) / (max - min)) * 100;
  return (
    <div className="space-y-2">
      <div className="flex items-baseline justify-between">
        <label htmlFor={id} className="text-[13px] font-medium text-ink">
          {label}
        </label>
        <output htmlFor={id} className="font-display text-xl tabular-nums leading-none text-ink">
          {value.toFixed(decimals)}
          <span className="ml-1 font-sans text-xs text-stone">{unit}</span>
        </output>
      </div>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(event) => onChange(Number(event.target.value))}
        className="range-field h-6 w-full cursor-pointer appearance-none bg-transparent"
        style={{ ["--fill" as string]: `${percent}%` }}
      />
      <div className="flex justify-between text-[11px] tabular-nums text-stone">
        <span>
          {min.toFixed(decimals)} {unit}
        </span>
        <span>
          {max.toFixed(decimals)} {unit}
        </span>
      </div>
    </div>
  );
}

/* ───────────── Segmented control ───────────── */

interface SegmentedProps<T extends string> {
  label: string;
  value: T;
  options: { value: T; label: string }[];
  onChange: (value: T) => void;
  className?: string;
}

export function Segmented<T extends string>({ label, value, options, onChange, className }: SegmentedProps<T>) {
  return (
    <div role="radiogroup" aria-label={label} className={cn("grid auto-cols-fr grid-flow-col rounded-full bg-sand/70 p-1", className)}>
      {options.map((option) => {
        const selected = option.value === value;
        return (
          <button
            key={option.value}
            type="button"
            role="radio"
            aria-checked={selected}
            onClick={() => onChange(option.value)}
            className={cn(
              "rounded-full px-3 py-1.5 text-[12.5px] font-semibold transition-colors duration-300",
              selected ? "bg-ivory text-ink shadow-[0_1px_2px_rgb(29_25_21/0.08)]" : "text-ink/75 hover:text-ink",
            )}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}

/* ───────────── Switch ───────────── */

export function Switch({ label, description, checked, onChange }: { label: string; description?: string; checked: boolean; onChange: (checked: boolean) => void }) {
  const id = useId();
  return (
    <div className="flex items-start justify-between gap-4">
      <div>
        <label htmlFor={id} className="text-[13px] font-medium text-ink">
          {label}
        </label>
        {description && <p className="mt-0.5 text-xs leading-relaxed text-stone">{description}</p>}
      </div>
      <button
        id={id}
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={cn(
          "relative mt-0.5 h-6 w-11 shrink-0 rounded-full transition-colors duration-300",
          checked ? "bg-ink" : "bg-oat",
        )}
      >
        <span
          className={cn(
            "absolute left-0.5 top-0.5 size-5 rounded-full bg-ivory shadow-sm transition-transform duration-300 ease-luxe",
            checked && "translate-x-5",
          )}
        />
      </button>
    </div>
  );
}

/* ───────────── Icon button ───────────── */

export function IconButton({
  label,
  onClick,
  children,
  pressed,
  className,
  disabled,
}: {
  label: string;
  onClick: () => void;
  children: ReactNode;
  pressed?: boolean;
  className?: string;
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      title={label}
      aria-pressed={pressed}
      disabled={disabled}
      className={cn(
        "grid size-10 place-items-center rounded-full text-ink transition-colors duration-300 hover:bg-sand disabled:pointer-events-none disabled:opacity-40",
        pressed && "bg-ink text-ivory hover:bg-ink",
        className,
      )}
    >
      {children}
    </button>
  );
}
