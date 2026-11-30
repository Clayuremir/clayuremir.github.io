import { Suspense } from "react";
import { Footer } from "@/components/layout/Footer";
import { Navbar } from "@/components/layout/Navbar";
import { SmoothScroll } from "@/components/layout/SmoothScroll";

/** Marketing shell: navigation, footer and smooth scrolling. The studio has its own layout. */
export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <SmoothScroll />
      <Navbar />
      <main id="main" tabIndex={-1} className="outline-none">
        {children}
      </main>
      {/* Its own hydration unit (see the homepage). */}
      <Suspense>
        <Footer />
      </Suspense>
    </>
  );
}
