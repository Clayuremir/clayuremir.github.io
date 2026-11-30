import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ChevronRight } from "lucide-react";
import { furniture, getFurniture } from "@/lib/data/furniture";
import { CATEGORIES, ROOM_LABELS, productRender, relatedFurniture } from "@/lib/data/catalog";
import { TEMPLATES, templateImage } from "@/lib/studio/templates";
import { Container } from "@/components/ui/Container";
import { ProductCard } from "@/components/furniture/ProductCard";
import { Tilt } from "@/components/ui/Tilt";
import { ProductDetail } from "@/components/furniture/ProductDetail";
import { JsonLd } from "@/components/seo/JsonLd";
import { absoluteUrl } from "@/lib/utils/siteUrl";

export function generateStaticParams() {
  return furniture.map((item) => ({ id: item.id }));
}

export async function generateMetadata({ params }: PageProps<"/furniture/[id]">): Promise<Metadata> {
  const { id } = await params;
  const item = getFurniture(id);
  if (!item) return {};
  return {
    title: item.name,
    description: item.description,
    alternates: { canonical: `/furniture/${item.id}` },
    openGraph: {
      title: `${item.name} — DreamRoom 3D`,
      description: item.description,
      images: [{ url: productRender(item.modelId), width: 640, height: 640 }],
    },
  };
}

/** The body depends on the URL, so it sits behind a boundary with a skeleton (instant navigation). */
export default function ProductPage({ params }: PageProps<"/furniture/[id]">) {
  return (
    <Suspense fallback={<ProductSkeleton />}>
      <Product params={params} />
    </Suspense>
  );
}

function ProductSkeleton() {
  return (
    <section aria-busy="true" className="bg-ivory pb-20 pt-28 md:pb-28 md:pt-36">
      <Container className="grid gap-10 lg:grid-cols-12 lg:gap-16">
        <div className="aspect-square animate-pulse rounded-card bg-sand/70 md:aspect-[5/4] lg:col-span-7" />
        <div className="space-y-4 lg:col-span-5">
          <div className="h-3 w-32 animate-pulse rounded bg-sand" />
          <div className="h-12 w-3/4 animate-pulse rounded bg-sand" />
          <div className="h-8 w-28 animate-pulse rounded bg-sand" />
          <div className="h-24 animate-pulse rounded bg-sand/70" />
        </div>
      </Container>
    </section>
  );
}

async function Product({ params }: Pick<PageProps<"/furniture/[id]">, "params">) {
  const { id } = await params;
  const item = getFurniture(id);
  if (!item) notFound();
  const category = CATEGORIES.find((c) => c.id === item.category)!;
  const related = relatedFurniture(item, 4);
  const inTemplates = TEMPLATES.filter((template) => template.design.layout.some((piece) => piece.furnitureId === item.id));

  const product = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: item.name,
    description: item.description,
    sku: item.id,
    category: category.singular,
    brand: { "@type": "Brand", name: `DreamRoom · ${item.collection}` },
    image: absoluteUrl(productRender(item.modelId)),
    url: absoluteUrl(`/furniture/${item.id}`),
    width: { "@type": "QuantitativeValue", value: item.dimensions.w, unitCode: "CMT" },
    depth: { "@type": "QuantitativeValue", value: item.dimensions.d, unitCode: "CMT" },
    height: { "@type": "QuantitativeValue", value: item.dimensions.h, unitCode: "CMT" },
    color: item.colors.map((c) => c.name).join(", "),
    offers: { "@type": "Offer", price: item.price, priceCurrency: "USD", url: absoluteUrl(`/furniture/${item.id}`) },
  };

  return (
    <>
      <JsonLd data={product} />
      <section className="bg-ivory pb-20 pt-28 md:pb-28 md:pt-36">
        <Container>
          <nav aria-label="Breadcrumb" className="mb-8 text-ui text-stone">
            <ol className="flex flex-wrap items-center gap-1.5">
              <li>
                <Link href="/furniture" className="link-underline pb-0.5 hover:text-ink">
                  Furniture
                </Link>
              </li>
              <ChevronRight aria-hidden strokeWidth={1.6} className="size-3.5" />
              <li>
                <Link href={`/furniture?category=${category.id}`} className="link-underline pb-0.5 hover:text-ink">
                  {category.label}
                </Link>
              </li>
              <ChevronRight aria-hidden strokeWidth={1.6} className="size-3.5" />
              <li aria-current="page" className="text-ink">
                {item.name}
              </li>
            </ol>
          </nav>
          <ProductDetail item={item} />
        </Container>
      </section>

      {inTemplates.length > 0 && (
        <section aria-labelledby="in-rooms" className="bg-linen py-block md:py-block-lg">
          <Container>
            <p className="eyebrow text-oak">See it in a room</p>
            <h2 id="in-rooms" className="mt-4 max-w-2xl font-display text-display-md text-ink">
              Start from a room that already has it.
            </h2>
            <ul className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {inTemplates.map((template) => (
                <li key={template.id}>
                  <Tilt>
                    <Link href={`/studio?template=${template.id}`} className="group block">
                      <span className="tilt-frame relative block aspect-[3/2] overflow-hidden rounded-card bg-sand">
                        <Image
                          src={templateImage(template.id)}
                          alt={`${template.name}, rendered in the 3D studio`}
                          fill
                          sizes="(min-width: 1024px) 30vw, (min-width: 640px) 45vw, 90vw"
                          className="tilt-media object-cover"
                        />
                        <span aria-hidden className="glare" />
                      </span>
                      <span className="mt-4 flex items-baseline justify-between gap-3">
                        <span className="font-display text-2xl text-ink">{template.name}</span>
                        <span className="text-note text-stone">{ROOM_LABELS[template.room]}</span>
                      </span>
                      <span className="mt-1 block text-ui leading-relaxed text-stone">{template.summary}</span>
                      <span className="link-underline mt-3 inline-block pb-0.5 text-ui font-semibold text-oak">Open in the 3D studio</span>
                    </Link>
                  </Tilt>
                </li>
              ))}
            </ul>
          </Container>
        </section>
      )}

      {related.length > 0 && (
        <section aria-labelledby="pairs-with" className="bg-ivory py-block md:py-block-lg">
          <Container>
            <p className="eyebrow text-oak">Pairs well with</p>
            <h2 id="pairs-with" className="mt-4 font-display text-display-md text-ink">
              For the same room.
            </h2>
            <ul className="mt-10 grid grid-cols-2 gap-x-4 gap-y-12 md:grid-cols-4 md:gap-x-6">
              {related.map((other) => (
                <li key={other.id}>
                  <ProductCard item={other} sizes="(min-width: 768px) 23vw, 46vw" />
                </li>
              ))}
            </ul>
          </Container>
        </section>
      )}
    </>
  );
}
