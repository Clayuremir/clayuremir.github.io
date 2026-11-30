import { Suspense } from "react";
import { BeforeAfter } from "@/components/homepage/BeforeAfter";
import { ConsultationCTA } from "@/components/homepage/ConsultationCTA";
import { FeaturedFurniture } from "@/components/homepage/FeaturedFurniture";
import { Hero } from "@/components/homepage/Hero";
import { HowItWorks } from "@/components/homepage/HowItWorks";
import { Portfolio } from "@/components/homepage/Portfolio";
import { RoomCategories } from "@/components/homepage/RoomCategories";
import { Testimonials } from "@/components/homepage/Testimonials";
import { JsonLd } from "@/components/seo/JsonLd";
import { site } from "@/lib/data/site";
import { SITE_URL, absoluteUrl } from "@/lib/utils/siteUrl";

const [street, cityLine] = site.address;
const organization = {
  "@context": "https://schema.org",
  "@type": "HomeAndConstructionBusiness",
  name: site.name,
  description: site.description,
  url: SITE_URL,
  image: absoluteUrl("/images/og.jpg"),
  email: site.email,
  telephone: site.phone,
  address: {
    "@type": "PostalAddress",
    streetAddress: street,
    postalCode: cityLine.match(/\d{4}/)?.[0],
    addressLocality: cityLine.split(",")[0].replace(/\d+/g, "").trim(),
    addressCountry: "DK",
  },
};

export default function HomePage() {
  return (
    <>
      <JsonLd data={organization} />
      <Hero />
      {/* Each boundary is a separate hydration unit, so React hydrates the page in
          several short tasks instead of one long one. The HTML is identical. */}
      <Suspense>
        <RoomCategories />
      </Suspense>
      <Suspense>
        <HowItWorks />
      </Suspense>
      <Suspense>
        <FeaturedFurniture />
      </Suspense>
      <Suspense>
        <Portfolio />
      </Suspense>
      <Suspense>
        <BeforeAfter />
      </Suspense>
      <Suspense>
        <Testimonials />
      </Suspense>
      <Suspense>
        <ConsultationCTA />
      </Suspense>
    </>
  );
}
