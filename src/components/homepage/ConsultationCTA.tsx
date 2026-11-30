import Image from "next/image";
import { CalendarCheck, MapPin, NotebookPen } from "lucide-react";
import { unsplash } from "@/lib/utils/images";
import { Button } from "@/components/ui/Button";
import { Reveal } from "@/components/ui/Reveal";
import { Tilt } from "@/components/ui/Tilt";
import { HomeConsultationForm } from "./HomeConsultationForm";

const details = [
  { Icon: CalendarCheck, text: "Free, 30 minutes, no obligation" },
  { Icon: MapPin, text: "By video call or in our Copenhagen studio" },
  { Icon: NotebookPen, text: "A written room plan within 48 hours" },
];

/** Homepage close: the consultation pitch beside the booking form itself. */
export function ConsultationCTA() {
  return (
    <section id="book" aria-labelledby="consult-title" className="scroll-mt-24 bg-ivory px-gutter pb-section md:px-gutter-lg md:pb-section-lg">
      <Reveal className="mx-auto grid max-w-content overflow-hidden rounded-card bg-charcoal text-ivory lg:grid-cols-2">
        <div className="flex flex-col p-8 py-14 sm:p-12 md:p-16 lg:p-20">
          <p className="eyebrow flex items-center gap-3 text-oat">
            <span aria-hidden className="h-px w-8 bg-current opacity-60" />
            Design consultation
          </p>
          <h2 id="consult-title" className="mt-5 font-display text-display-lg text-ivory">
            Talk it through with <em className="text-oat">a designer.</em>
          </h2>
          <p className="mt-6 max-w-md text-lead leading-relaxed text-ivory/70">
            Bring a floor plan, a few photos or just a feeling. We&rsquo;ll shape the room with you, then build it
            together in the studio — down to the last cushion.
          </p>
          <ul className="mt-8 space-y-3">
            {details.map(({ Icon, text }) => (
              <li key={text} className="flex items-center gap-3 text-body text-ivory/85">
                <span aria-hidden className="icon-tile icon-tile-dark size-9 shrink-0">
                  <Icon strokeWidth={1.4} className="size-[18px] text-oat" />
                </span>
                {text}
              </li>
            ))}
          </ul>
          <div className="mt-10">
            <Button href="/studio" variant="outline-light" size="lg">
              Or start designing in 3D
            </Button>
          </div>
          <Tilt className="mt-12 hidden flex-1 lg:flex lg:flex-col">
            <div className="tilt-frame relative min-h-[260px] flex-1 overflow-hidden rounded-card">
              <Image
                src={unsplash("1618221639244-c1a8502c0eb9")}
                alt="A calm living room with a bay window, linen sofa and natural textures"
                fill
                sizes="(min-width: 1320px) 520px, 40vw"
                className="tilt-media object-cover"
              />
              <span aria-hidden className="glare" />
            </div>
          </Tilt>
        </div>

        <div className="m-1.5 rounded-field bg-ivory p-5 text-ink shadow-lift [box-shadow:inset_0_1px_0_#fff,var(--shadow-lift)] sm:m-2 sm:p-10 lg:m-3 lg:p-12">
          <h3 className="font-display text-display-sm text-ink">Book a free consultation</h3>
          <p className="mt-2 mb-8 text-body-sm text-stone">All fields are required unless marked optional.</p>
          <HomeConsultationForm />
        </div>
      </Reveal>
    </section>
  );
}
