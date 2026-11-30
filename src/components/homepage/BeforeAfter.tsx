import { requireFurniture } from "@/lib/data/furniture";
import { formatPrice } from "@/lib/utils/format";
import { Container } from "@/components/ui/Container";
import { Reveal } from "@/components/ui/Reveal";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { CompareSlider } from "./CompareSlider";

// The pieces placed in the "after" render — priced from the live catalogue.
const placed = [
  "sorrento-sofa",
  "nimbus-lounge-chair",
  "travertine-drum-table",
  "oak-pedestal-side-table",
  "column-floor-lamp",
  "dune-wool-rug",
  "olive-tree",
  "mira-art-pair",
].map(requireFurniture);

const total = placed.reduce((sum, item) => sum + item.price, 0);

export function BeforeAfter() {
  return (
    <section aria-labelledby="transform-title" className="bg-linen py-section md:py-section-lg">
      {/* Phones: heading → slider → list. Desktop: heading and list on the left, slider spanning both rows. */}
      <Container className="grid gap-12 lg:grid-cols-12 lg:grid-rows-[auto_1fr] lg:gap-x-12 lg:gap-y-10">
        <Reveal className="lg:col-span-4">
          <SectionHeading
            eyebrow="Before / After"
            title={
              <span id="transform-title">
                Same room. <em className="text-walnut">A different story.</em>
              </span>
            }
            description="Both images are rendered by the DreamRoom engine from the same camera — an empty shell, then the same room after one studio session. Drag to compare."
          />
        </Reveal>
        <Reveal className="lg:col-span-8 lg:col-start-5 lg:row-span-2 lg:row-start-1 lg:self-center">
          <CompareSlider
            before={{ src: "/images/renders/before.jpg", alt: "Before: an empty room with concrete floor, bare walls and moving boxes" }}
            after={{
              src: "/images/renders/after.jpg",
              alt: "After: the same room with oak floors, a linen sofa, bouclé chair, travertine table, art and an olive tree",
            }}
          />
        </Reveal>
        <div className="lg:col-span-4">
          <Reveal>
            <p data-depth="10" className="eyebrow text-stone">What went in</p>
            <ul className="mt-4 divide-y divide-ink/10 border-y border-ink/10 text-body-sm">
              {placed.map((item) => (
                <li key={item.id} className="flex items-baseline justify-between gap-4 py-2.5">
                  <span className="text-ink">{item.name}</span>
                  <span className="tabular-nums text-stone">{formatPrice(item.price)}</span>
                </li>
              ))}
            </ul>
            <p className="mt-4 flex items-baseline justify-between text-body">
              <span className="font-semibold text-ink">Furniture &amp; decor</span>
              <span className="font-display text-3xl tabular-nums text-ink">{formatPrice(total)}</span>
            </p>
            <p className="mt-1 text-xs text-stone">Finishes: oak plank floor, limewash walls, sheer linen curtains.</p>
          </Reveal>
        </div>
      </Container>
    </section>
  );
}
