import { getImageProps } from "next/image";

/**
 * Art-directed still of the hero room, rendered from the same 3D scene.
 * Shown instantly (it's the LCP-friendly layer), under the live canvas while
 * it loads, and on its own for devices that can't run WebGL.
 */
export function HeroPoster() {
  const common = { alt: "", sizes: "100vw", quality: 80, loading: "eager" as const };
  const {
    props: { srcSet: desktop },
  } = getImageProps({ ...common, src: "/images/renders/hero-desktop.jpg", width: 1920, height: 1080 });
  const {
    props: { srcSet: mobile, ...rest },
  } = getImageProps({ ...common, src: "/images/renders/hero-mobile.jpg", width: 780, height: 1688 });

  return (
    <picture>
      <source media="(min-aspect-ratio: 1/1)" srcSet={desktop} />
      <source media="(max-aspect-ratio: 1/1)" srcSet={mobile} />
      {/* eslint-disable-next-line jsx-a11y/alt-text -- decorative; alt="" comes from getImageProps */}
      <img {...rest} fetchPriority="high" className="absolute inset-0 size-full object-cover" />
    </picture>
  );
}
