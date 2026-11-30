import Image from "next/image";
import { CalendarCheck, MapPin, NotebookPen } from "lucide-react";
import { unsplash } from "@/lib/utils/images";
import { Button } from "@/components/ui/Button";
import { Reveal } from "@/components/ui/Reveal";

const details = [
  { Icon: CalendarCheck, text: "Free, 30 minutes, no obligation" },
  { Icon: MapPin, text: "By video call or in our Copenhagen studio" },
  { Icon: NotebookPen, text: "A written room plan within 48 hours" },
];

export function ConsultationCTA() {
  return (
    <section aria-labelledby="consult-title" className="bg-ivory px-5 pb-24 md:px-10 md:pb-36">
      <Reveal className="mx-auto grid max-w-[1320px] overflow-hidden rounded-card bg-charcoal text-ivory lg:grid-cols-2">
        <div className="flex flex-col justify-center p-8 py-14 sm:p-12 md:p-16 lg:p-20">
          <p className="eyebrow flex items-center gap-3 text-oat">
            <span aria-hidden className="h-px w-8 bg-current opacity-60" />
            Design consultation
          </p>
          <h2 id="consult-title" className="mt-5 font-display text-display-lg text-ivory">
            Talk it through with <em className="text-oat">a designer.</em>
          </h2>
          <p className="mt-6 max-w-md text-[17px] leading-relaxed text-ivory/70">
            Bring a floor plan, a few photos or just a feeling. We&rsquo;ll shape the room with you, then build it
            together in the studio — down to the last cushion.
          </p>
          <ul className="mt-8 space-y-3">
            {details.map(({ Icon, text }) => (
              <li key={text} className="flex items-center gap-3 text-[15px] text-ivory/85">
                <Icon aria-hidden strokeWidth={1.4} className="size-[18px] text-oat" />
                {text}
              </li>
            ))}
          </ul>
          <div className="mt-10 flex flex-wrap gap-3">
            <Button href="/contact" variant="light" size="lg" arrow>
              Book a consultation
            </Button>
            <Button href="/studio" variant="outline-light" size="lg">
              Start designing
            </Button>
          </div>
        </div>
        <div className="relative min-h-[320px] lg:min-h-[640px]">
          <Image
            src={unsplash("1618221639244-c1a8502c0eb9")}
            alt="A calm living room with a bay window, linen sofa and natural textures"
            fill
            sizes="(min-width: 1024px) 50vw, 100vw"
            className="object-cover"
          />
        </div>
      </Reveal>
    </section>
  );
}
