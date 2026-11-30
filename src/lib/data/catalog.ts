import type { FurnitureCategory, FurnitureItem, RoomType } from "@/types";
import { furniture } from "./furniture";

/** Shared labels and filters for the catalogue (site pages and the studio). */

export const CATEGORIES: { id: FurnitureCategory; label: string; singular: string }[] = [
  { id: "sofas", label: "Sofas", singular: "Sofa" },
  { id: "chairs", label: "Chairs", singular: "Chair" },
  { id: "tables", label: "Tables", singular: "Table" },
  { id: "storage", label: "Storage", singular: "Storage" },
  { id: "beds", label: "Beds", singular: "Bed" },
  { id: "kitchen", label: "Kitchen", singular: "Kitchen" },
  { id: "lighting", label: "Lighting", singular: "Lighting" },
  { id: "decor", label: "Decor", singular: "Decor" },
];

export const categoryLabel = (id: FurnitureCategory) => CATEGORIES.find((c) => c.id === id)?.singular ?? id;

export const ROOM_LABELS: Record<RoomType, string> = {
  living: "Living room",
  bedroom: "Bedroom",
  kitchen: "Kitchen",
  office: "Home office",
};

/** Material families, derived from each product's material list. */
export const MATERIAL_FAMILIES = [
  { id: "wood", label: "Wood", test: /\b(oak|walnut|ash|beech|timber)\b/i },
  { id: "fabric", label: "Fabric", test: /linen|velvet|bouclé|boucle|twill|wool|upholster/i },
  { id: "leather", label: "Leather", test: /leather/i },
  { id: "stone", label: "Stone", test: /marble|travertine|\bstone\b/i },
  { id: "metal", label: "Metal", test: /brass|steel|aluminium/i },
  { id: "ceramic", label: "Ceramic", test: /stoneware|ceramic|glaze/i },
] as const;
export type MaterialFamily = (typeof MATERIAL_FAMILIES)[number]["id"];

export function materialFamilies(item: FurnitureItem): MaterialFamily[] {
  return MATERIAL_FAMILIES.filter((family) => item.materials.some((m) => family.test.test(m))).map((family) => family.id);
}

export const PRICE_RANGES = [
  { id: "under-500", label: "Under $500", min: 0, max: 500 },
  { id: "500-1500", label: "$500 – $1,500", min: 500, max: 1500 },
  { id: "1500-3000", label: "$1,500 – $3,000", min: 1500, max: 3000 },
  { id: "3000-plus", label: "$3,000+", min: 3000, max: Infinity },
] as const;
export type PriceRange = (typeof PRICE_RANGES)[number]["id"];

export const SORTS = [
  { id: "featured", label: "Featured" },
  { id: "price-asc", label: "Price: low to high" },
  { id: "price-desc", label: "Price: high to low" },
  { id: "name", label: "Name" },
] as const;
export type SortId = (typeof SORTS)[number]["id"];

export interface CatalogFilters {
  query: string;
  category: FurnitureCategory | null;
  room: RoomType | null;
  material: MaterialFamily | null;
  price: PriceRange | null;
  sort: SortId;
}

export const EMPTY_FILTERS: CatalogFilters = { query: "", category: null, room: null, material: null, price: null, sort: "featured" };

const normalise = (text: string) =>
  text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "");

/** Apply filters + sort. Search matches name, collection, category, materials, colours and description. */
export function filterCatalog(filters: CatalogFilters, items: FurnitureItem[] = furniture) {
  const words = normalise(filters.query).split(/\s+/).filter(Boolean);
  const range = PRICE_RANGES.find((r) => r.id === filters.price);
  const result = items.filter((item) => {
    if (filters.category && item.category !== filters.category) return false;
    if (filters.room && !item.roomTypes.includes(filters.room)) return false;
    if (filters.material && !materialFamilies(item).includes(filters.material)) return false;
    if (range && (item.price < range.min || item.price >= range.max)) return false;
    if (words.length) {
      const haystack = normalise(
        [item.name, item.collection, categoryLabel(item.category), ...item.materials, ...item.colors.map((c) => c.name), item.description].join(" "),
      );
      if (!words.every((word) => haystack.includes(word))) return false;
    }
    return true;
  });
  const order = new Map(items.map((item, i) => [item.id, i]));
  const featuredFirst = (a: FurnitureItem, b: FurnitureItem) =>
    Number(Boolean(b.featured)) - Number(Boolean(a.featured)) || order.get(a.id)! - order.get(b.id)!;
  const sorters: Record<SortId, (a: FurnitureItem, b: FurnitureItem) => number> = {
    featured: featuredFirst,
    "price-asc": (a, b) => a.price - b.price,
    "price-desc": (a, b) => b.price - a.price,
    name: (a, b) => a.name.localeCompare(b.name),
  };
  return result.sort(sorters[filters.sort]);
}

/** Filters ↔ URL query (`/furniture?room=bedroom&category=beds`), ignoring anything invalid. */
export function filtersFromParams(params: URLSearchParams): CatalogFilters {
  const pick = <T extends string>(value: string | null, allowed: readonly T[]) => (value && (allowed as readonly string[]).includes(value) ? (value as T) : null);
  return {
    query: (params.get("q") ?? "").slice(0, 80),
    category: pick(params.get("category"), CATEGORIES.map((c) => c.id)),
    room: pick(params.get("room"), Object.keys(ROOM_LABELS) as RoomType[]),
    material: pick(params.get("material"), MATERIAL_FAMILIES.map((m) => m.id)),
    price: pick(params.get("price"), PRICE_RANGES.map((p) => p.id)),
    sort: pick(params.get("sort"), SORTS.map((s) => s.id)) ?? "featured",
  };
}

export function filtersToQuery(filters: CatalogFilters) {
  const params = new URLSearchParams();
  if (filters.query.trim()) params.set("q", filters.query.trim());
  if (filters.category) params.set("category", filters.category);
  if (filters.room) params.set("room", filters.room);
  if (filters.material) params.set("material", filters.material);
  if (filters.price) params.set("price", filters.price);
  if (filters.sort !== "featured") params.set("sort", filters.sort);
  const query = params.toString();
  return query ? `?${query}` : "";
}

/** Product page URL. */
export const productHref = (id: string) => `/furniture/${id}`;

/** Pieces that go with this one: same room, different category first. */
export function relatedFurniture(item: FurnitureItem, count = 4) {
  return furniture
    .filter((other) => other.id !== item.id && other.roomTypes.some((room) => item.roomTypes.includes(room)))
    .sort((a, b) => Number(a.category === item.category) - Number(b.category === item.category))
    .slice(0, count);
}

/** Studio render of a piece, from its own 3D model (see /dev/product). */
export const productRender = (modelId: string) => `/images/furniture/${modelId}.jpg`;
