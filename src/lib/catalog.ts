import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { query } from "@/lib/db";
import type { Category, Product, ProductSize } from "@/data/products";

// Cached storefront reads. Admin changes call refreshShop() with these tags
// so they show up in the shop soon after.
export const TAGS = {
  products: "products",
  banners: "banners",
  settings: "settings",
} as const;

export type ProductRow = {
  id: string;
  slug: string;
  name: string;
  category_id: string;
  short_description: string;
  description: string;
  price: number;
  original_price: number | null;
  image: string;
  gallery: string[];
  sizes: ProductSize[];
  flavours: string[];
  is_eggless: boolean;
  egg_option: boolean;
  is_bestseller: boolean;
  is_new: boolean;
  in_stock: boolean;
  stock: number | null; // null: not counted
  active: boolean;
  ingredients: string[];
  highlights: string[];
  storage_instructions: string | null;
  delivery_info: string | null;
  rating: string;
  reviews_count: number;
};

export function toProduct(r: ProductRow): Product {
  return {
    id: r.id,
    slug: r.slug,
    name: r.name,
    category: r.category_id,
    price: r.price,
    originalPrice: r.original_price ?? undefined,
    rating: Number(r.rating),
    reviewsCount: r.reviews_count,
    image: r.image,
    galleryImages: r.gallery.length ? r.gallery : [r.image],
    shortDescription: r.short_description,
    description: r.description,
    sizes: r.sizes,
    weightOptions: r.sizes.length ? r.sizes.map((s) => s.label) : undefined,
    flavours: r.flavours,
    isEggless: r.is_eggless,
    eggOption: r.egg_option,
    isBestseller: r.is_bestseller,
    isNewArrival: r.is_new,
    inStock: r.in_stock && r.stock !== 0,
    ingredients: r.ingredients,
    highlights: r.highlights,
    storageInstructions: r.storage_instructions ?? undefined,
    deliveryInfo: r.delivery_info ?? undefined,
  };
}

export type Catalog = { products: Product[]; categories: Category[] };

/** Active products and categories (with live product counts). */
export async function getCatalog(): Promise<Catalog> {
  "use cache";
  cacheTag(TAGS.products);
  cacheLife("minutes");

  const [rows, cats] = await Promise.all([
    query<ProductRow>(`select * from products where active order by is_bestseller desc, created_at`),
    query<{ id: string; name: string; image: string | null; count: number }>(
      `select c.id, c.name, c.image, count(p.id)::int as count
         from categories c left join products p on p.category_id = c.id and p.active
        group by c.id order by c.sort, c.name`
    ),
  ]);
  return {
    products: rows.map(toProduct),
    categories: cats.map((c) => ({ id: c.id, name: c.name, image: c.image ?? undefined, count: c.count })),
  };
}

export async function getProductBySlug(slug: string): Promise<Product | null> {
  const { products } = await getCatalog();
  return products.find((p) => p.slug === slug) ?? null;
}

export type Banner = {
  id: number;
  eyebrow: string | null;
  title: string;
  subtitle: string | null;
  badge: string | null;
  cta_label: string;
  link: string;
  image: string;
};

export async function getActiveBanners(): Promise<Banner[]> {
  "use cache";
  cacheTag(TAGS.banners);
  cacheLife("minutes");
  return query<Banner>(
    `select id, eyebrow, title, subtitle, badge, cta_label, link, image
       from banners where active order by sort, id`
  );
}

export type StoreSettings = {
  store: { name: string; email: string; phone: string; address: string; hours: string };
  delivery: { charge: number; freeAbove: number; slots: string[] };
};

export const DEFAULT_SETTINGS: StoreSettings = {
  store: { name: "Sandton Bakery", email: "", phone: "", address: "", hours: "" },
  delivery: {
    charge: 49,
    freeAbove: 1500,
    slots: ["10:00 AM - 12:00 PM", "02:00 PM - 04:00 PM", "04:00 PM - 06:00 PM"],
  },
};

export async function getStoreSettings(): Promise<StoreSettings> {
  "use cache";
  cacheTag(TAGS.settings);
  cacheLife("minutes");
  const rows = await query<{ key: keyof StoreSettings; value: never }>(`select key, value from settings`);
  const out = structuredClone(DEFAULT_SETTINGS);
  for (const r of rows) {
    if (r.key in out) Object.assign(out[r.key], r.value);
  }
  return out;
}

export function deliveryChargeFor(subtotal: number, settings: StoreSettings): number {
  if (subtotal === 0 || subtotal >= settings.delivery.freeAbove) return 0;
  return settings.delivery.charge;
}
