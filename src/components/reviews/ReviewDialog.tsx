"use client";

import { useId, useState } from "react";
import { useForm, useWatch, type UseFormRegisterReturn } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { AlertCircle, CheckCircle2, Star } from "lucide-react";
import { Dialog } from "@/components/ui/Dialog";
import { Button } from "@/components/ui/Button";
import { CheckboxField, FormAlert, Honeypot, SelectField, TextAreaField, TextField } from "@/components/ui/form";
import { site } from "@/lib/data/site";
import { openEmailDraft } from "@/lib/studio/summary";
import { RATINGS, ROOM_TYPES, labelOf } from "@/lib/validation/options";
import { reviewSchema, type ReviewForm } from "@/lib/validation/forms";
import { cn } from "@/lib/utils/cn";

const CONSENT = `${site.name} may publish this review with my name, project and city.`;

/**
 * "Write a review": a star rating and a few lines, validated in the browser
 * (Zod), then written into an email in the visitor's email app, ready to send
 * to the studio — the same hand-off as the consultation and quote forms.
 */
export function ReviewDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [sent, setSent] = useState(false);
  const close = () => {
    onClose();
    setSent(false);
  };

  return (
    <Dialog
      open={open}
      onClose={close}
      title={sent ? "Thank you" : "Write a review"}
      description={sent ? undefined : "Tell other homeowners how your project went. Your email address is never published."}
    >
      {sent ? <SentView onClose={close} /> : <ReviewFormView onSent={() => setSent(true)} />}
    </Dialog>
  );
}

function ReviewFormView({ onSent }: { onSent: () => void }) {
  const {
    register,
    handleSubmit,
    control,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(reviewSchema),
    defaultValues: { rating: "", name: "", email: "", project: "", city: "", review: "", consent: false, website: "" },
  });
  const rating = useWatch({ control, name: "rating" });

  const submit = (values: ReviewForm) => {
    const stars = Number(values.rating);
    const project = labelOf(ROOM_TYPES, values.project);
    const body = [
      `Rating: ${"★".repeat(stars)}${"☆".repeat(5 - stars)} (${values.rating}/5, ${labelOf(RATINGS, values.rating)})`,
      `Name: ${values.name}`,
      `Email: ${values.email}`,
      `Project: ${project}`,
      values.city ? `City: ${values.city}` : null,
      "",
      values.review,
      "",
      `✓ ${CONSENT}`,
    ]
      .filter((line) => line !== null)
      .join("\n");
    openEmailDraft(site.email, `Review: ${values.rating}/5 for my ${project.toLowerCase()}`, body);
    onSent();
  };

  return (
    <form noValidate onSubmit={handleSubmit(submit)} className="relative space-y-5">
      <StarRating value={rating} error={errors.rating?.message} field={register("rating")} />
      <div className="grid gap-5 sm:grid-cols-2">
        <TextField label="Name" autoComplete="name" hint="Shown with your review." error={errors.name?.message} {...register("name")} />
        <TextField label="Email" type="email" autoComplete="email" hint="Never published." error={errors.email?.message} {...register("email")} />
      </div>
      <div className="grid gap-5 sm:grid-cols-2">
        <SelectField label="Project" placeholder="Choose a room" options={ROOM_TYPES} error={errors.project?.message} {...register("project")} />
        <TextField label="City" optional autoComplete="address-level2" error={errors.city?.message} {...register("city")} />
      </div>
      <TextAreaField
        label="Your review"
        rows={5}
        placeholder="What did you change, how did the 3D studio help, and how does the room feel now?"
        error={errors.review?.message}
        {...register("review")}
      />
      <CheckboxField label={CONSENT} error={errors.consent?.message} {...register("consent")} />
      <Honeypot {...register("website")} />

      <FormAlert tone="info">We&rsquo;ll open your email app with your review filled in — you just press send.</FormAlert>
      <Button type="submit">Continue in your email app</Button>
    </form>
  );
}

/** Five radio buttons drawn as stars: arrow keys move between them, hovering previews a rating. */
function StarRating({ value, error, field }: { value: string; error?: string; field: UseFormRegisterReturn }) {
  const [hover, setHover] = useState<string | null>(null);
  const errorId = useId();
  const shown = hover ?? value;

  return (
    <fieldset>
      <legend className="mb-1.5 text-[13px] font-medium text-ink">Your rating</legend>
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
        <div className="-ml-1 flex" onPointerLeave={() => setHover(null)}>
          {RATINGS.map((rating) => (
            <label
              key={rating.value}
              onPointerEnter={() => setHover(rating.value)}
              className="cursor-pointer rounded-full p-1 has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ink/40"
            >
              <input
                type="radio"
                value={rating.value}
                aria-describedby={error ? errorId : undefined}
                className="sr-only"
                {...field}
              />
              <Star
                aria-hidden
                strokeWidth={1.4}
                className={cn(
                  "size-7 transition-colors duration-200",
                  shown && Number(rating.value) <= Number(shown) ? "fill-oak text-oak" : "text-ink/30",
                )}
              />
              <span className="sr-only">
                {rating.value} {rating.value === "1" ? "star" : "stars"}, {rating.label}
              </span>
            </label>
          ))}
        </div>
        <span aria-hidden className="text-[13px] text-stone">
          {shown ? labelOf(RATINGS, shown) : "Choose 1 to 5 stars"}
        </span>
      </div>
      {error && (
        <p id={errorId} className="mt-1.5 flex items-center gap-1.5 text-[12px] text-[#8c3b2a]">
          <AlertCircle aria-hidden strokeWidth={1.8} className="size-3.5 shrink-0" />
          {error}
        </p>
      )}
    </fieldset>
  );
}

function SentView({ onClose }: { onClose: () => void }) {
  return (
    <div className="space-y-5" role="status">
      <CheckCircle2 aria-hidden strokeWidth={1.3} className="size-10 text-[#4f6a46]" />
      <p className="text-[14px] leading-relaxed text-stone">
        Your email app should have opened with your review ready to send to{" "}
        <span className="font-semibold text-ink">{site.email}</span> — press send and it reaches the studio. Nothing opened? Write to us
        at that address.
      </p>
      <Button size="sm" variant="secondary" onClick={onClose}>
        Done
      </Button>
    </div>
  );
}
