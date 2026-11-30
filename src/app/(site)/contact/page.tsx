import type { Metadata } from "next";
import { Clock, Mail, MapPin, Phone } from "lucide-react";
import { site } from "@/lib/data/site";
import { Container } from "@/components/ui/Container";
import { PageIntro } from "@/components/ui/PageIntro";
import { Button } from "@/components/ui/Button";
import { Tilt } from "@/components/ui/Tilt";
import { ConsultationForm } from "@/components/contact/ConsultationForm";

export const metadata: Metadata = {
  title: "Contact",
  description: "Book a free 30-minute design consultation, or request a quotation for a room you've designed in 3D.",
};

const steps = [
  { title: "We reply within a working day", body: "A designer reads your note and suggests times that suit you." },
  { title: "30 minutes, by video, phone or in the studio", body: "We talk through the room, how you live in it, and your budget." },
  { title: "Your room, in 3D", body: "We send a first layout you can open, change and share in the 3D studio." },
];

export default function ContactPage() {
  return (
    <>
      <PageIntro
        eyebrow="Contact"
        title={
          <>
            Let&rsquo;s talk about <em className="text-walnut">your room.</em>
          </>
        }
        description="Book a free 30-minute consultation with one of our designers, or ask us anything."
      />
      <section className="bg-ivory py-band md:py-band-lg">
        <Container className="grid gap-14 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-20">
          <div className="space-y-12">
            <div>
              <h2 className="eyebrow text-stone">What happens next</h2>
              <ol className="mt-6 space-y-6">
                {steps.map((step, index) => (
                  <li key={step.title} className="flex gap-4">
                    <span className="grid size-8 shrink-0 place-items-center rounded-full border border-ink/15 font-display text-lg leading-none text-ink">
                      {index + 1}
                    </span>
                    <div>
                      <p className="text-body font-semibold text-ink">{step.title}</p>
                      <p className="mt-1 text-body-sm leading-relaxed text-stone">{step.body}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>

            <div>
              <h2 className="eyebrow text-stone">The studio</h2>
              <ul className="mt-6 space-y-4 text-body text-ink">
                <li className="flex items-center gap-3">
                  <span aria-hidden className="icon-tile size-9 shrink-0">
                    <Mail strokeWidth={1.5} className="size-[18px] text-oak" />
                  </span>
                  <a href={`mailto:${site.email}`} className="link-underline pb-0.5">
                    {site.email}
                  </a>
                </li>
                <li className="flex items-center gap-3">
                  <span aria-hidden className="icon-tile size-9 shrink-0">
                    <Phone strokeWidth={1.5} className="size-[18px] text-oak" />
                  </span>
                  <a href={`tel:${site.phone.replace(/[^+\d]/g, "")}`} className="link-underline pb-0.5">
                    {site.phone}
                  </a>
                </li>
                <li className="flex items-center gap-3">
                  <span aria-hidden className="icon-tile size-9 shrink-0">
                    <MapPin strokeWidth={1.5} className="size-[18px] text-oak" />
                  </span>
                  <span>
                    {site.address.map((line) => (
                      <span key={line} className="block">
                        {line}
                      </span>
                    ))}
                  </span>
                </li>
                <li className="flex items-center gap-3">
                  <span aria-hidden className="icon-tile size-9 shrink-0">
                    <Clock strokeWidth={1.5} className="size-[18px] text-oak" />
                  </span>
                  {site.hours}
                </li>
              </ul>
            </div>

            <Tilt max={5}>
              <div className="raised rounded-card p-6">
                <p className="font-display text-2xl leading-snug text-ink">Already designed your room?</p>
                <p className="mt-2 text-body-sm leading-relaxed text-stone">
                  Request a quote straight from the 3D studio — we receive the exact layout, finishes and estimate.
                </p>
                <Button href="/studio" variant="secondary" size="sm" arrow className="mt-5">
                  Open the 3D studio
                </Button>
              </div>
            </Tilt>
          </div>

          <div className="rounded-card border border-line bg-ivory p-6 shadow-lift [box-shadow:inset_0_1px_0_#fff,var(--shadow-lift)] md:p-10">
            <h2 className="font-display text-display-sm text-ink">Book a free consultation</h2>
            <p className="mt-2 mb-8 text-body-sm text-stone">All fields are required unless marked optional.</p>
            <ConsultationForm />
          </div>
        </Container>
      </section>
    </>
  );
}
