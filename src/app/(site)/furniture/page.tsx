import type { Metadata } from "next";
import { furniture } from "@/lib/data/furniture";
import { Button } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { PageIntro } from "@/components/ui/PageIntro";
import { FurnitureCatalog } from "@/components/furniture/FurnitureCatalog";

export const metadata: Metadata = {
  title: "Furniture",
  description: "Sofas, chairs, tables, storage, kitchens, lighting and decor — every piece modelled in 3D at its real size, ready to place in your room.",
};

export default function FurniturePage() {
  return (
    <>
      <PageIntro
        eyebrow="The collection"
        title={
          <>
            Pieces made <em className="text-walnut">to live with.</em>
          </>
        }
        description={`${furniture.length} pieces, each modelled in 3D at its real size. Open one to turn it around, try its finishes and drop it straight into your room.`}
      />
      <section className="bg-ivory pb-24 pt-12 md:pb-32 md:pt-16">
        <Container>
          {/* Prerendered with every piece; filters in the URL apply right after hydration. */}
          <FurnitureCatalog />
        </Container>
      </section>
      <section className="bg-charcoal py-20 text-ivory md:py-24">
        <Container className="flex flex-col items-start justify-between gap-8 md:flex-row md:items-end">
          <div className="max-w-xl">
            <p className="eyebrow text-oat">Not sure it fits?</p>
            <h2 className="mt-4 font-display text-display-md">Try it in your room before you decide.</h2>
            <p className="mt-4 text-[15px] leading-relaxed text-ivory/70">
              Set your room&rsquo;s size in the 3D studio, add pieces at their real dimensions and watch the estimate update as you go.
            </p>
          </div>
          <Button href="/studio" variant="light" size="lg" arrow>
            Open the 3D studio
          </Button>
        </Container>
      </section>
    </>
  );
}
