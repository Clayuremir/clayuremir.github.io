import { Suspense } from "react";
import { Footer } from "@/components/layout/Footer";
import { Navbar } from "@/components/layout/Navbar";
import { PointerParallax } from "@/components/layout/PointerParallax";
import { SmoothScroll } from "@/components/layout/SmoothScroll";
import { ShelfHost } from "@/components/shelf/ShelfHost";

/**
 * Marketing shell: navigation, footer and smooth scrolling, plus the two
 * page-wide 3D helpers: cursor parallax for `data-depth` layers, and the
 * shared canvas that draws live 3D models inside product cards. The studio
 * has its own layout.
 */
export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <SmoothScroll />
      <PointerParallax />
      <ShelfHost />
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
