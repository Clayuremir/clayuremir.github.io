import Image from "next/image";
import Link from "next/link";
import { rooms } from "@/lib/data/rooms";
import { templatesFor } from "@/lib/studio/templates";
import { formatPrice } from "@/lib/utils/format";
import { cn } from "@/lib/utils/cn";
import { Button } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { Reveal } from "@/components/ui/Reveal";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Tilt } from "@/components/ui/Tilt";

export function RoomCategories() {
  return (
    <section aria-labelledby="rooms-title" className="bg-ivory py-section md:py-section-lg">
      <Container>
        <Reveal>
          <SectionHeading
            eyebrow="Explore rooms"
            title={
              <span id="rooms-title">
                Four rooms, <em className="text-walnut">endlessly</em> yours.
              </span>
            }
            description="Start from a room our designers have already composed, then change anything — the layout, the finishes, every single piece."
            action={
              <Button href="/rooms" variant="ghost" arrow>
                All room types
              </Button>
            }
          />
        </Reveal>

        <Reveal stagger={0.12} className="mt-14 grid gap-x-6 gap-y-14 sm:grid-cols-2 md:mt-20 lg:grid-cols-4">
          {rooms.map((room, index) => (
            <article key={room.id} data-reveal className={cn("group", index % 2 === 1 && "lg:mt-24")}>
              <Tilt>
                <Link
                  href={`/rooms#${room.id}`}
                  className="tilt-frame relative block overflow-hidden rounded-card bg-sand"
                  aria-label={`Explore ${room.name}`}
                >
                  <div className="relative aspect-[3/4]">
                    <Image
                      src={room.image}
                      alt={`${room.name} interior`}
                      fill
                      sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw"
                      className="tilt-media object-cover"
                    />
                  </div>
                  <span aria-hidden className="glare" />
                  <span className="chip-3d eyebrow absolute left-4 top-4 z-[3] rounded-full bg-ivory/85 px-3 py-1.5 text-tiny text-ink backdrop-blur-sm">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                </Link>
                <div className="lift mt-6 flex items-baseline justify-between gap-4">
                  <h3 className="font-display text-title-lg leading-none text-ink">{room.name}</h3>
                  <span className="text-xs font-medium text-stone">{templatesFor(room.id).length} starter layouts</span>
                </div>
                <p className="mt-1.5 text-sm italic text-walnut">{room.tagline}</p>
                <p className="mt-3 text-body leading-relaxed text-stone">{room.description}</p>
                <p className="mt-4 text-ui text-stone">
                  Typical budget{" "}
                  <span className="font-semibold text-ink">
                    {formatPrice(room.typicalBudget[0])}–{formatPrice(room.typicalBudget[1])}
                  </span>
                </p>
                <div className="mt-5 flex items-center gap-6 border-t border-line pt-5">
                  <Link href={`/rooms#${room.id}`} className="link-underline pb-0.5 text-sm font-semibold text-ink">
                    Explore
                  </Link>
                  <Link href={`/studio?room=${room.id}`} className="link-underline pb-0.5 text-sm font-semibold text-oak">
                    Customize in 3D
                  </Link>
                </div>
              </Tilt>
            </article>
          ))}
        </Reveal>
      </Container>
    </section>
  );
}
