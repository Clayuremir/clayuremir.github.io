import Image from "next/image";
import Link from "next/link";
import { featuredFurniture } from "@/lib/data/furniture";
import { categoryLabel, productHref } from "@/lib/data/catalog";
import { formatPrice } from "@/lib/utils/format";
import { Button } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { Reveal } from "@/components/ui/Reveal";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Tilt } from "@/components/ui/Tilt";
import { Carousel } from "./Carousel";

export function FeaturedFurniture() {
  return (
    <section aria-labelledby="collection-title" className="overflow-hidden bg-ivory py-section md:py-section-lg">
      <Container>
        <Reveal>
          <SectionHeading
            eyebrow="The collection"
            title={<span id="collection-title">Pieces made to live with.</span>}
            description="Every piece in the studio is a real product with real dimensions, real finishes and a real price."
          />
        </Reveal>
      </Container>

      <Carousel
        label="Featured furniture"
        className="mt-14 md:mt-16"
        footer={
          <Button href="/furniture" variant="ghost" arrow>
            Browse all furniture
          </Button>
        }
      >
        {featuredFurniture.map((item) => (
          // Whole cards fill the row: 1 per view on phones, 2 on tablets, 3 on laptops, 4 on wide screens (gap-6 = 1.5rem).
          <article
            key={item.id}
            className="group shrink-0 grow-0 basis-full snap-start sm:basis-[calc((100%-1.5rem)/2)] lg:basis-[calc((100%-3rem)/3)] xl:basis-[calc((100%-4.5rem)/4)]"
          >
            <Tilt>
              <Link
                href={productHref(item.id)}
                className="tilt-frame relative block overflow-hidden rounded-card bg-sand"
                aria-label={item.name}
              >
                <div className="relative aspect-[4/5]">
                  {item.image && (
                    <Image
                      src={item.image}
                      alt={item.name}
                      fill
                      sizes="(min-width: 1280px) 320px, (min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                      className="tilt-media object-cover"
                    />
                  )}
                </div>
                <span aria-hidden className="glare" />
                <span className="chip-3d eyebrow absolute left-4 top-4 z-[3] rounded-full bg-ivory/85 px-3 py-1.5 text-tiny text-ink backdrop-blur-sm">
                  {categoryLabel(item.category)}
                </span>
              </Link>
              <div className="lift mt-5 flex items-start justify-between gap-4">
                <div>
                  <p className="eyebrow text-stone">{item.collection} collection</p>
                  <h3 className="mt-2 font-display text-title leading-none text-ink">{item.name}</h3>
                </div>
                <p className="pt-5 text-body font-semibold tabular-nums text-ink">{formatPrice(item.price)}</p>
              </div>
              <p className="mt-2 text-sm text-stone">{item.materials[0]}</p>
              <div className="mt-4 flex items-center gap-1.5">
                {item.colors.map((color) => (
                  <span
                    key={color.name}
                    title={color.name}
                    className="size-3.5 rounded-full ring-1 ring-ink/10"
                    style={{ backgroundColor: color.hex }}
                  />
                ))}
                <span className="ml-2 text-xs text-stone">
                  {item.colors.length} {item.colors.length === 1 ? "finish" : "finishes"}
                </span>
              </div>
            </Tilt>
          </article>
        ))}
      </Carousel>
    </section>
  );
}
