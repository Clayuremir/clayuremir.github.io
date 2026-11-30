"use client";

import { useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Download } from "lucide-react";
import { Dialog } from "@/components/ui/Dialog";
import { Button } from "@/components/ui/Button";
import { CheckboxField, FormAlert, Honeypot, TextAreaField, TextField } from "@/components/ui/form";
import { site } from "@/lib/data/site";
import { computeBudget } from "@/lib/calculations/budget";
import { downloadDesignFile } from "@/lib/studio/persistence";
import { designSummaryText, openEmailDraft, roomSummary } from "@/lib/studio/summary";
import { quoteSchema, type QuoteForm } from "@/lib/validation/forms";
import { formatPrice } from "@/lib/utils/format";
import { useDialogStore } from "@/store/dialogStore";
import { designOf, useStudioStore } from "@/store/studioStore";

/**
 * "Get a quote": writes the request — contact details, the room, every piece
 * with its price and the estimate — into an email in the visitor's email app,
 * ready to send to the studio, and offers the design file to attach.
 */
export function QuoteDialog() {
  const open = useDialogStore((state) => state.dialog === "quote");
  const [sent, setSent] = useState(false);
  const close = () => {
    useDialogStore.getState().setDialog(null);
    setSent(false);
  };

  return (
    <Dialog
      open={open}
      onClose={close}
      title={sent ? "Finish in your email app" : "Request a quotation"}
      description={
        sent ? undefined : "A designer checks your room, confirms availability and lead times, and replies with a written quote within one working day."
      }
    >
      {sent ? <SentView onClose={close} /> : <QuoteFormView onSent={() => setSent(true)} />}
    </Dialog>
  );
}

function QuoteFormView({ onSent }: { onSent: () => void }) {
  const room = useStudioStore((state) => state.room);
  const layout = useStudioStore((state) => state.layout);
  const walls = useStudioStore((state) => state.walls);
  const floor = useStudioStore((state) => state.floor);
  const projectName = useStudioStore((state) => state.projectName);
  const budget = useMemo(() => computeBudget({ room, layout, walls, floor }), [room, layout, walls, floor]);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(quoteSchema),
    defaultValues: { name: "", email: "", phone: "", message: "", consent: false, website: "" },
  });

  const submit = (values: QuoteForm) => {
    const design = designOf(useStudioStore.getState());
    const body = [
      `Name: ${values.name}`,
      `Email: ${values.email}`,
      values.phone ? `Phone: ${values.phone}` : null,
      "",
      designSummaryText(design),
      values.message ? `\nMessage:\n${values.message}` : null,
      "\n(I'll attach the design file.)",
    ]
      .filter((line) => line !== null)
      .join("\n");
    openEmailDraft(site.email, `Quotation request — ${design.projectName}`, body);
    onSent();
  };

  return (
    <form noValidate onSubmit={handleSubmit(submit)} className="relative space-y-5">
      <div className="flex items-center justify-between gap-4 rounded-[3px] border border-line bg-linen px-4 py-3">
        <div className="min-w-0">
          <p className="truncate text-[14px] font-semibold text-ink">{projectName}</p>
          <p className="truncate text-[12px] tabular-nums text-stone">
            {roomSummary(room)} · {budget.furniture.pieces} {budget.furniture.pieces === 1 ? "piece" : "pieces"}
          </p>
        </div>
        <div className="shrink-0 text-right">
          <p className="eyebrow text-[9.5px] text-stone">Estimate</p>
          <p className="font-display text-[22px] leading-none tabular-nums text-ink">{formatPrice(budget.total)}</p>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <TextField label="Name" autoComplete="name" error={errors.name?.message} {...register("name")} />
        <TextField label="Email" type="email" autoComplete="email" error={errors.email?.message} {...register("email")} />
      </div>
      <TextField
        label="Phone"
        type="tel"
        autoComplete="tel"
        optional
        hint="Include the country code if you're outside Denmark."
        error={errors.phone?.message}
        {...register("phone")}
      />
      <TextAreaField
        label="Anything we should know?"
        optional
        placeholder="Timeline, delivery floor and lift access, pieces you'd like to swap…"
        error={errors.message?.message}
        {...register("message")}
      />
      <Honeypot {...register("website")} />
      <CheckboxField
        label="DreamRoom may contact me about this quotation. The design and my details are only used for this request."
        error={errors.consent?.message}
        {...register("consent")}
      />

      <FormAlert tone="info">
        We&rsquo;ll open your email app with the request and the full estimate filled in — you just press send.
      </FormAlert>

      <Button type="submit" className="w-full">
        Continue in your email app
      </Button>
    </form>
  );
}

function SentView({ onClose }: { onClose: () => void }) {
  return (
    <div className="space-y-5">
      <p className="text-[14px] leading-relaxed text-stone">
        Your email app should have opened with the request ready to send to <span className="font-semibold text-ink">{site.email}</span>.
        Attach the design file so we can open your exact room:
      </p>
      <div className="flex flex-wrap gap-3">
        <Button size="sm" onClick={() => downloadDesignFile(designOf(useStudioStore.getState()))}>
          <Download aria-hidden strokeWidth={1.8} className="size-4" />
          Download design file
        </Button>
        <Button size="sm" variant="secondary" onClick={onClose}>
          Done
        </Button>
      </div>
      <p className="text-[12px] leading-relaxed text-stone">Nothing opened? Write to {site.email} and attach the file.</p>
    </div>
  );
}
