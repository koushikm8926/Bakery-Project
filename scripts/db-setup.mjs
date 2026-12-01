// Creates the schema and seeds starter data. Safe to re-run: existing rows are kept.
//   npm run db:setup
import { readFile } from "node:fs/promises";
import pg from "pg";
import { PRODUCTS, CATEGORIES } from "../src/data/products.ts";

const url = process.env.DATABASE_URL_UNPOOLED || process.env.DATABASE_URL;
if (!url) {
  console.error("DATABASE_URL is not set. Run `vercel env pull .env.local` first.");
  process.exit(1);
}

const client = new pg.Client({ connectionString: url });
await client.connect();

const SIZE_MULTIPLIER = { "500g": 1, "1kg": 1.35, "2kg": 2.4 };

try {
  await client.query("begin");
  await client.query(await readFile(new URL("../db/schema.sql", import.meta.url), "utf8"));

  // Categories
  for (const [i, c] of CATEGORIES.filter((c) => c.id !== "all").entries()) {
    await client.query(
      `insert into categories (id, name, image, sort) values ($1, $2, $3, $4)
       on conflict (id) do nothing`,
      [c.id, c.name, c.image ?? null, i]
    );
  }

  // Products – sizes keep the prices the storefront used before (weight multipliers)
  for (const p of PRODUCTS) {
    const sizes = (p.weightOptions ?? []).map((label) => ({
      label,
      price: Math.round(p.price * (SIZE_MULTIPLIER[label] ?? 1)),
    }));
    await client.query(
      `insert into products (id, slug, name, category_id, short_description, description, price,
         original_price, image, gallery, sizes, is_eggless, egg_option, is_bestseller, is_new, in_stock,
         ingredients, highlights, storage_instructions, delivery_info, rating, reviews_count)
       values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19,$20,$21,$22)
       on conflict (id) do nothing`,
      [
        p.id, p.slug, p.name, p.category, p.shortDescription, p.description, p.price,
        p.originalPrice ?? null, p.image, p.galleryImages ?? [], JSON.stringify(sizes),
        p.isEggless, p.category === "cakes", !!p.isBestseller, !!p.isNewArrival, p.inStock,
        p.ingredients ?? [], p.highlights ?? [], p.storageInstructions ?? null,
        p.deliveryInfo ?? null, p.rating, p.reviewsCount,
      ]
    );
  }

  // Coupons previously hard-coded in the cart
  const coupons = [
    ["BAKERY15", "percent", 15],
    ["BAKERY20", "percent", 20],
    ["FLAT100", "flat", 100],
    ["SWEET100", "flat", 100],
  ];
  for (const [code, type, value] of coupons) {
    await client.query(
      `insert into coupons (code, type, value) values ($1, $2, $3) on conflict (code) do nothing`,
      [code, type, value]
    );
  }

  // Home page promo banner (previously hard-coded)
  const { rowCount } = await client.query("select 1 from banners limit 1");
  if (!rowCount) {
    await client.query(
      `insert into banners (eyebrow, title, subtitle, badge, cta_label, link, image)
       values ($1, $2, $3, $4, $5, $6, $7)`,
      [
        "Special Offer",
        "Bakery Gift Boxes",
        "A perfect treat for every celebration. Curated assortments of French macarons, fresh butter cookies, and artisan confectionery.",
        "Up to 15% Off",
        "Shop Gift Boxes",
        "/shop?category=bakery-items",
        "/images/products/bakery-gift-box.jpg",
      ]
    );
  }

  // Starter ingredient list for inventory tracking
  const ingredients = [
    ["Cake flour", "kg", 40, 10],
    ["Bread flour", "kg", 35, 10],
    ["Castor sugar", "kg", 30, 8],
    ["Unsalted butter", "kg", 18, 6],
    ["Fresh cream", "L", 12, 5],
    ["Free-range eggs", "dozen", 20, 6],
    ["Belgian dark chocolate", "kg", 9, 4],
    ["Cocoa powder", "kg", 5, 2],
    ["Cream cheese", "kg", 6, 3],
    ["Fresh strawberries", "kg", 3, 2],
    ["Vanilla extract", "L", 1.5, 0.5],
    ["Yeast", "kg", 2, 0.5],
  ];
  for (const [name, unit, stock, low] of ingredients) {
    await client.query(
      `insert into ingredients (name, unit, stock, low_stock_threshold) values ($1, $2, $3, $4)
       on conflict (name) do nothing`,
      [name, unit, stock, low]
    );
  }

  // Store settings
  const settings = {
    store: {
      name: "Sandton Bakery",
      email: "hello@sandtonbakery.co.za",
      phone: "+27 63 383 5284",
      address: "54A Stiglingh Road, Edenburg, Sandton 2191, South Africa",
      hours: "Mon–Sun, 7:00 AM – 8:00 PM",
    },
    delivery: {
      charge: 49,
      freeAbove: 1500,
      slots: ["10:00 AM - 12:00 PM", "02:00 PM - 04:00 PM", "04:00 PM - 06:00 PM"],
    },
  };
  for (const [key, value] of Object.entries(settings)) {
    await client.query(
      `insert into settings (key, value) values ($1, $2) on conflict (key) do nothing`,
      [key, JSON.stringify(value)]
    );
  }

  await client.query("commit");
  console.log("Database schema is up to date and starter data is seeded.");
} catch (err) {
  await client.query("rollback");
  console.error(err);
  process.exitCode = 1;
} finally {
  await client.end();
}
