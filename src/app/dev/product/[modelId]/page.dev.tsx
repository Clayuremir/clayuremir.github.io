import { notFound } from "next/navigation";
import { furniture } from "@/lib/data/furniture";
import { ProductRig } from "./ProductRig";

/**
 * Development-only product photo rig: renders one catalogue model on a soft
 * studio backdrop so thumbnails can be captured from the real 3D models.
 * Returns 404 in production builds.
 */
export const instant = false;

export function generateStaticParams() {
  return furniture.map((item) => ({ modelId: item.modelId }));
}

export default async function ProductPage({ params }: { params: Promise<{ modelId: string }> }) {
  if (process.env.NODE_ENV === "production") notFound();
  const { modelId } = await params;
  const product = furniture.find((item) => item.modelId === modelId);
  if (!product) notFound();
  return <ProductRig modelId={modelId} color={product.colors[0].hex} wall={product.mount === "wall"} />;
}
