import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { rooms } from "@/lib/data/rooms";
import { projects } from "@/lib/data/projects";
import { furniture } from "@/lib/data/furniture";
import { computeBudget } from "@/lib/calculations/budget";
import { roomArea } from "@/lib/studio/room";
import { templateImage, templatesFor } from "@/lib/studio/templates";
import { formatPrice } from "@/lib/utils/format";
import { cn } from "@/lib/utils/cn";
import { Button } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { PageIntro } from "@/components/ui/PageIntro";
import { Reveal } from "@/components/ui/Reveal";

export const metadata: Metadata = {
  title: "Explore Rooms",
  description: "Living rooms, bedrooms, kitchens and home offices — furnished starting layouts you can open and customise in 3D.",
};

export default function RoomsPage() {
  return (
    <>
      <PageIntro
        eyebrow="Explore rooms"
        title={
          <>
            Find the room you want <em className="text-walnut">to live in.</em>
          </>
        }
        description="Four room types, each with furnished starting layouts built from real pieces at real prices. Open one in the 3D studio and make it yours."
      >
        <nav aria-label="Room types" className="mt-10 flex flex-wrap gap-2">
          {rooms.map((room) => (
            <a
              key={room.id}
              href={`#${room.id}`}
              className="inline-flex h-10 items-center rounded-full border border-ink/15 px-5 text-[13px] font-semibold text-ink transition-colors hover:border-ink"
            >
              {room.name}
            </a>
          ))}
        </nav>
      </PageIntro>

      {rooms.map((room, index) => {
        const templates = templatesFor(room.id);
        const pieces = furniture.filter((item) => item.roomTypes.includes(room.id)).length;
        const roomProjects = projects.filter((project) => project.roomType === room.id).length;
        return (
          <section
            key={room.id}
            id={room.id}
            aria-labelledby={`${room.id}-title`}
            className={cn("scroll-mt-20 py-20 md:py-28", index % 2 ? "bg-linen" : "bg-ivory")}
          >
            <Container className="grid gap-12 lg:grid-cols-12 lg:gap-16">
              <Reveal className="lg:col-span-5">
                <p className="eyebrow text-oak">
                  {String(index + 1).padStart(2, "0")} · {room.tagline}
                </p>
                <h2 id={`${room.id}-title`} className="mt-4 font-display text-display-lg text-ink">
                  {room.name}
                </h2>
                <p className="mt-5 max-w-md text-[16px] leading-relaxed text-stone">{room.description}</p>
                <div className="relative mt-8 aspect-[4/3] overflow-hidden rounded-card bg-sand">
                  <Image src={room.image} alt={`A ${room.name.toLowerCase()} for inspiration`} fill sizes="(min-width: 1024px) 38vw, 100vw" className="object-cover" />
                </div>
                <dl className="mt-6 grid grid-cols-2 gap-3">
                  <div className="rounded-card border border-line px-4 py-3">
                    <dt className="text-[11px] text-stone">Typical full-room budget</dt>
                    <dd className="mt-1 text-[15px] font-semibold tabular-nums text-ink">
                      {formatPrice(room.typicalBudget[0])}–{formatPrice(room.typicalBudget[1])}
                    </dd>
                  </div>
                  <div className="rounded-card border border-line px-4 py-3">
                    <dt className="text-[11px] text-stone">Pieces that suit it</dt>
                    <dd className="mt-1 text-[15px] font-semibold tabular-nums text-ink">{pieces} in the collection</dd>
                  </div>
                </dl>
                <div className="mt-6 flex flex-wrap gap-x-6 gap-y-3 text-[14px] font-semibold">
                  <Link href={`/furniture?room=${room.id}`} className="link-underline pb-0.5 text-ink">
                    Shop pieces for this room
                  </Link>
                  {roomProjects > 0 && (
                    <Link href={`/projects?room=${room.id}`} className="link-underline pb-0.5 text-ink">
                      See {roomProjects} {roomProjects === 1 ? "project" : "projects"}
                    </Link>
                  )}
                </div>
              </Reveal>

              <div className="lg:col-span-7">
                <p className="eyebrow text-stone">Starting layouts · rendered in the 3D studio</p>
                <ul className="mt-5 space-y-10">
                  {templates.map((template) => {
                    const budget = computeBudget(template.design);
                    const { room: size } = template.design;
                    return (
                      <li key={template.id}>
                        <Link href={`/studio?template=${template.id}`} className="group block">
                          <span className="relative block aspect-[3/2] overflow-hidden rounded-card bg-sand">
                            <Image
                              src={templateImage(template.id)}
                              alt={`${template.name}: ${template.summary}`}
                              fill
                              sizes="(min-width: 1024px) 54vw, 100vw"
                              className="object-cover transition-transform duration-[1400ms] ease-luxe group-hover:scale-[1.03]"
                            />
                            <span className="absolute bottom-4 right-4 flex items-center gap-2 rounded-full bg-ink px-4 py-2.5 text-[13px] font-semibold text-ivory shadow-soft transition-colors group-hover:bg-walnut">
                              Customize in 3D
                              <ArrowUpRight aria-hidden strokeWidth={1.6} className="size-4 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                            </span>
                          </span>
                          <span className="mt-5 flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
                            <span className="font-display text-[30px] leading-tight text-ink">{template.name}</span>
                            <span className="text-[14px] tabular-nums text-stone">
                              Estimate <span className="font-semibold text-ink">{formatPrice(budget.total)}</span>
                            </span>
                          </span>
                          <span className="mt-2 block max-w-xl text-[15px] leading-relaxed text-stone">{template.summary}</span>
                          <span className="mt-3 block text-[12.5px] tabular-nums text-stone">
                            {size.width.toFixed(1)} × {size.depth.toFixed(1)} m · {roomArea(size).toFixed(1)} m² · {budget.furniture.pieces} pieces
                          </span>
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </div>
            </Container>
          </section>
        );
      })}

      <section className="bg-charcoal py-20 text-ivory md:py-24">
        <Container className="flex flex-col items-start justify-between gap-8 md:flex-row md:items-end">
          <div className="max-w-xl">
            <p className="eyebrow text-oat">Something else in mind?</p>
            <h2 className="mt-4 font-display text-display-md">A hallway, a nursery, a whole floor.</h2>
            <p className="mt-4 text-[15px] leading-relaxed text-ivory/70">
              Tell us about the space and a designer will build a first layout for you to open in the studio.
            </p>
          </div>
          <Button href="/contact" variant="light" size="lg" arrow>
            Book a consultation
          </Button>
        </Container>
      </section>
    </>
  );
}
