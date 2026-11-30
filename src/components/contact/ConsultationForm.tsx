"use client";

import { useState } from "react";
import { useForm, useWatch, type Resolver } from "react-hook-form";
import { CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { FormAlert, Honeypot, SelectField, TextAreaField, TextField } from "@/components/ui/form";
import { site } from "@/lib/data/site";
import { openEmailDraft } from "@/lib/studio/summary";
import { BUDGET_RANGES, CONTACT_METHODS, ROOM_TYPES } from "@/lib/validation/options";
import type { ConsultationForm as ConsultationValues } from "@/lib/validation/forms";
import { cn } from "@/lib/utils/cn";

/**
 * Zod and the schema load the first time the form validates (on submit), not
 * with the page — the same rules, ~45 KB less JavaScript before anyone types.
 */
const lazyResolver: Resolver<ConsultationValues> = async (values, context, options) => {
  const [{ zodResolver }, { consultationSchema }] = await Promise.all([import("@hookform/resolvers/zod"), import("@/lib/validation/forms")]);
  return zodResolver(consultationSchema)(values, context, options);
};

const labelOf = (list: readonly { value: string; label: string }[], value: string) => list.find((item) => item.value === value)?.label ?? value;

/**
 * Book a free consultation. Validated in the browser (Zod), then written into
 * an email in the visitor's email app, ready to send to the studio.
 */
export function ConsultationForm() {
  const [sent, setSent] = useState(false);
  const {
    register,
    handleSubmit,
    control,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: lazyResolver,
    defaultValues: {
      name: "",
      email: "",
      phone: "",
      roomType: "",
      budgetRange: "",
      preferredContact: "email",
      description: "",
      website: "",
    },
  });
  const preferred = useWatch({ control, name: "preferredContact" });

  const submit = (values: ConsultationValues) => {
    const body = [
      `Name: ${values.name}`,
      `Email: ${values.email}`,
      values.phone ? `Phone: ${values.phone}` : null,
      `Room: ${labelOf(ROOM_TYPES, values.roomType)}`,
      `Budget: ${labelOf(BUDGET_RANGES, values.budgetRange)}`,
      `Preferred contact: ${labelOf(CONTACT_METHODS, values.preferredContact)}`,
      "",
      values.description,
    ]
      .filter((line) => line !== null)
      .join("\n");
    openEmailDraft(site.email, `Consultation request — ${labelOf(ROOM_TYPES, values.roomType)}`, body);
    setSent(true);
  };

  if (sent) {
    return (
      <div className="space-y-5" role="status">
        <CheckCircle2 aria-hidden strokeWidth={1.3} className="size-10 text-[#4f6a46]" />
        <h2 className="font-display text-3xl leading-tight text-ink">Almost there.</h2>
        <p className="text-[15px] leading-relaxed text-stone">
          Your email app should have opened with the request filled in — press send and we&rsquo;ll reply within one working day.
          Nothing opened? Write to{" "}
          <a href={`mailto:${site.email}`} className="link-underline pb-0.5 font-semibold text-ink">
            {site.email}
          </a>
          .
        </p>
        <Button size="sm" variant="secondary" onClick={() => setSent(false)}>
          Send another request
        </Button>
      </div>
    );
  }

  return (
    <form noValidate onSubmit={handleSubmit(submit)} className="relative space-y-5">
      <div className="grid gap-5 sm:grid-cols-2">
        <TextField label="Name" autoComplete="name" error={errors.name?.message} {...register("name")} />
        <TextField label="Email" type="email" autoComplete="email" error={errors.email?.message} {...register("email")} />
      </div>
      <TextField
        label="Phone"
        type="tel"
        autoComplete="tel"
        optional
        hint="Needed if you'd like a call back."
        error={errors.phone?.message}
        {...register("phone")}
      />
      <div className="grid gap-5 sm:grid-cols-2">
        <SelectField label="Room" placeholder="Choose a room" options={ROOM_TYPES} error={errors.roomType?.message} {...register("roomType")} />
        <SelectField
          label="Budget range"
          placeholder="Choose a range"
          options={BUDGET_RANGES}
          error={errors.budgetRange?.message}
          {...register("budgetRange")}
        />
      </div>

      <fieldset>
        <legend className="mb-1.5 text-[13px] font-medium text-ink">How should we reach you?</legend>
        <div className="grid grid-cols-3 gap-2">
          {CONTACT_METHODS.map((method) => (
            <label
              key={method.value}
              className={cn(
                "flex h-11 cursor-pointer items-center justify-center rounded-[3px] border text-[13px] font-semibold transition-colors has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ink/40",
                preferred === method.value ? "border-ink bg-ink text-ivory" : "border-ink/15 text-ink hover:border-ink/50",
              )}
            >
              <input type="radio" value={method.value} className="sr-only" {...register("preferredContact")} />
              {method.label}
            </label>
          ))}
        </div>
      </fieldset>

      <TextAreaField
        label="Tell us about your project"
        rows={5}
        placeholder="The room, what you'd like to change, your timeline — and anything you already love."
        error={errors.description?.message}
        {...register("description")}
      />
      <Honeypot {...register("website")} />

      <FormAlert tone="info">We&rsquo;ll open your email app with your request filled in — you just press send.</FormAlert>

      <div className="flex flex-wrap items-center gap-4">
        <Button type="submit" size="lg" disabled={isSubmitting}>
          {isSubmitting ? "Checking…" : "Continue in your email app"}
        </Button>
        <p className="text-[12.5px] leading-relaxed text-stone">Free, 30 minutes, no obligation.</p>
      </div>
    </form>
  );
}
