"use server";

import { refreshShop } from "@/lib/refresh-shop";
import { metric } from "@vercel/functions";
import { query, queryOne, transaction } from "@/lib/db";
import { getCurrentUser } from "@/lib/session";
import { getStoreSettings, deliveryChargeFor, TAGS, type ProductRow } from "@/lib/catalog";
import { logActivity } from "@/lib/activity";
import {
  createPayfastPayment, payfastConfig, paymentPath, PAYFAST_MIN_RAND, type PayfastPayment,
} from "@/lib/payfast";
import { withEggSurcharge } from "@/data/products";
import { EMAIL_RE, PHONE_RE, isoDay, couponDiscount } from "@/lib/format";

// ---------------------------------------------------------------------------
// Coupons
// ---------------------------------------------------------------------------

type CouponRow = {
  code: string;
  type: "percent" | "flat";
  value: number;
  min_subtotal: number;
  max_uses: number | null;
  used_count: number;
  expires_at: string | null;
  active: boolean;
};

export type CouponInfo = { code: string; type: "percent" | "flat"; value: number; minSubtotal: number };

function couponProblem(c: CouponRow | null, subtotal: number): string | null {
  if (!c || !c.active) return "That coupon code isn't valid.";
  if (c.expires_at && c.expires_at < isoDay()) return "That coupon has expired.";
  if (c.max_uses != null && c.used_count >= c.max_uses) return "That coupon has been fully redeemed.";
  if (subtotal < c.min_subtotal) return `Spend at least R${c.min_subtotal} to use this coupon.`;
  return null;
}

export async function validateCoupon(
  rawCode: string,
  subtotal: number
): Promise<{ ok: true; coupon: CouponInfo } | { ok: false; error: string }> {
  const code = String(rawCode ?? "").trim().toUpperCase().slice(0, 40);
  if (!code) return { ok: false, error: "Enter a coupon code." };
  const c = await queryOne<CouponRow>(
    `select code, type, value, min_subtotal, max_uses, used_count, expires_at::text, active
       from coupons where code = $1`,
    [code]
  );
  const problem = couponProblem(c, subtotal);
  if (problem || !c) return { ok: false, error: problem ?? "Invalid coupon." };
  return { ok: true, coupon: { code: c.code, type: c.type, value: c.value, minSubtotal: c.min_subtotal } };
}

// ---------------------------------------------------------------------------
// Orders
// ---------------------------------------------------------------------------

export type CheckoutInput = {
  items: { productId: string; size?: string; isEggless: boolean; quantity: number }[];
  customer: { name: string; email: string; phone: string; address: string };
  deliveryDate: string; // YYYY-MM-DD
  deliverySlot: string;
  paymentMethod: "cod" | "online";
  couponCode?: string;
  notes?: string;
};

export type PlacedOrder = {
  code: string;
  total: number;
  deliveryDate: string;
  deliverySlot: string;
  address: string;
  paymentMethod: string;
  createdAt: string;
  payment: PayfastPayment | null; // set when the customer must now pay on Payfast
};

class NotEnoughStock extends Error {
  constructor(readonly productId: string) {
    super("NOT_ENOUGH_STOCK");
  }
}

const randomCode = (prefix: string, digits: number) =>
  `${prefix}${Math.floor(10 ** (digits - 1) + Math.random() * 9 * 10 ** (digits - 1))}`;

export async function placeOrder(
  input: CheckoutInput
): Promise<{ ok: true; order: PlacedOrder } | { ok: false; error: string }> {
  const name = String(input.customer?.name ?? "").trim().slice(0, 120);
  const email = String(input.customer?.email ?? "").trim().toLowerCase().slice(0, 200);
  const phone = String(input.customer?.phone ?? "").trim().slice(0, 30);
  const address = String(input.customer?.address ?? "").trim().slice(0, 500);
  const notes = String(input.notes ?? "").trim().slice(0, 1000) || null;

  if (name.length < 2) return { ok: false, error: "Please enter your name." };
  if (!EMAIL_RE.test(email)) return { ok: false, error: "Please enter a valid email address." };
  if (!PHONE_RE.test(phone)) return { ok: false, error: "Please enter a valid phone number." };
  if (address.length < 10) return { ok: false, error: "Please enter your full delivery address." };
  if (!["cod", "online"].includes(input.paymentMethod)) {
    return { ok: false, error: "Choose a payment method." };
  }
  if (input.paymentMethod === "online" && !payfastConfig()) {
    return { ok: false, error: "Card payments aren't available right now. Please choose another payment method." };
  }

  const settings = await getStoreSettings();
  if (!settings.delivery.slots.includes(input.deliverySlot)) {
    return { ok: false, error: "Choose a delivery slot." };
  }
  const today = isoDay();
  const latest = isoDay(new Date(Date.now() + 30 * 86_400_000));
  if (!/^\d{4}-\d{2}-\d{2}$/.test(input.deliveryDate) || input.deliveryDate < today || input.deliveryDate > latest) {
    return { ok: false, error: "Choose a delivery date within the next 30 days." };
  }

  const items = Array.isArray(input.items) ? input.items.slice(0, 50) : [];
  if (!items.length) return { ok: false, error: "Your cart is empty." };

  // Prices always come from the database, never from the browser.
  const ids = [...new Set(items.map((i) => String(i.productId)))];
  const rows = await query<ProductRow>(`select * from products where id = any($1) and active`, [ids]);
  const byId = new Map(rows.map((r) => [r.id, r]));

  const lines: { product: ProductRow; size: string | null; qty: number; unit: number; isEggless: boolean }[] = [];
  for (const item of items) {
    const p = byId.get(String(item.productId));
    const qty = Math.floor(Number(item.quantity));
    if (!p) return { ok: false, error: "An item in your cart is no longer available. Please remove it." };
    if (!p.in_stock || p.stock === 0) return { ok: false, error: `${p.name} is out of stock. Please remove it from your cart.` };
    if (!(qty >= 1 && qty <= 50)) return { ok: false, error: "Invalid quantity." };
    let unit = p.price;
    let size: string | null = null;
    if (p.sizes.length) {
      const s = p.sizes.find((x) => x.label === item.size) ?? p.sizes[0];
      unit = s.price;
      size = s.label;
    }
    const isEggless = p.egg_option ? !!item.isEggless : p.is_eggless;
    lines.push({
      product: p,
      size,
      qty,
      unit: withEggSurcharge(unit, isEggless),
      isEggless,
    });
  }

  const subtotal = lines.reduce((sum, l) => sum + l.unit * l.qty, 0);
  const deliveryCharge = deliveryChargeFor(subtotal, settings);

  let discount = 0;
  let couponCode: string | null = null;
  if (input.couponCode) {
    const res = await validateCoupon(input.couponCode, subtotal);
    if (!res.ok) return { ok: false, error: res.error };
    discount = couponDiscount(res.coupon, subtotal);
    couponCode = res.coupon.code;
  }
  const total = Math.max(0, subtotal + deliveryCharge - discount);
  if (input.paymentMethod === "online" && total < PAYFAST_MIN_RAND) {
    return { ok: false, error: `Card payments start at R${PAYFAST_MIN_RAND}. Please choose another payment method.` };
  }
  const user = await getCurrentUser().catch(() => null);

  let soldOut = false;
  try {
    const order = await transaction(async (client) => {
      let code = randomCode("#SB", 6);
      for (let i = 0; i < 5; i++) {
        const { rowCount } = await client.query(`select 1 from orders where code = $1`, [code]);
        if (!rowCount) break;
        code = randomCode("#SB", 6);
      }
      const { rows: [o] } = await client.query<{ id: number; created_at: string }>(
        `insert into orders (code, user_id, customer_name, customer_email, customer_phone, address,
           delivery_date, delivery_slot, notes, subtotal, delivery_charge, discount, total,
           coupon_code, payment_method)
         values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15)
         returning id, created_at`,
        [code, user?.id ?? null, name, email, phone, address, input.deliveryDate, input.deliverySlot,
         notes, subtotal, deliveryCharge, discount, total, couponCode, input.paymentMethod]
      );
      // Take counted products from stock. Always in id order, so two orders can't deadlock.
      const wanted = new Map<string, number>();
      for (const l of lines) wanted.set(l.product.id, (wanted.get(l.product.id) ?? 0) + l.qty);
      const counted = new Set<string>();
      for (const [id, qty] of [...wanted].sort(([a], [b]) => (a < b ? -1 : 1))) {
        const { rows: [left] } = await client.query<{ stock: number | null }>(
          `update products set stock = stock - $2 where id = $1 and (stock is null or stock >= $2) returning stock`,
          [id, qty]
        );
        if (!left) throw new NotEnoughStock(id);
        if (left.stock !== null) counted.add(id);
        if (left.stock === 0) soldOut = true;
      }
      for (const l of lines) {
        await client.query(
          `insert into order_items (order_id, product_id, name, image, size, is_eggless, unit_price, quantity, stock_taken)
           values ($1,$2,$3,$4,$5,$6,$7,$8,$9)`,
          [o.id, l.product.id, l.product.name, l.product.image, l.size, l.isEggless, l.unit, l.qty, counted.has(l.product.id)]
        );
      }
      if (couponCode) {
        // Guarded increment so a coupon can't exceed max_uses under concurrency
        const { rowCount } = await client.query(
          `update coupons set used_count = used_count + 1
            where code = $1 and (max_uses is null or used_count < max_uses)`,
          [couponCode]
        );
        if (!rowCount) throw new Error("COUPON_EXHAUSTED");
      }
      await logActivity({ id: user?.id, name }, "placed order", "order", code, client);
      return { code, created_at: o.created_at };
    });

    if (soldOut) refreshShop(TAGS.products);
    metric("bakery.order.placed", 1, { payment_method: input.paymentMethod });
    metric("bakery.order.value", total, { payment_method: input.paymentMethod });

    return {
      ok: true,
      order: {
        code: order.code,
        total,
        deliveryDate: input.deliveryDate,
        deliverySlot: input.deliverySlot,
        address,
        paymentMethod: input.paymentMethod,
        createdAt: String(order.created_at),
        payment:
          input.paymentMethod === "online"
            ? createPayfastPayment({ code: order.code, total, customerName: name, customerEmail: email })
            : null,
      },
    };
  } catch (err) {
    if (err instanceof Error && err.message === "COUPON_EXHAUSTED") {
      return { ok: false, error: "That coupon has just been fully redeemed." };
    }
    if (err instanceof NotEnoughStock) {
      const p = byId.get(err.productId);
      const now = await queryOne<{ stock: number }>(`select stock from products where id = $1`, [err.productId]).catch(() => null);
      return {
        ok: false,
        error: now?.stock
          ? `Only ${now.stock} of ${p?.name} left. Please lower the quantity in your cart.`
          : `${p?.name} has just sold out. Please remove it from your cart.`,
      };
    }
    console.error("placeOrder failed", err);
    metric("bakery.order.failed", 1);
    return { ok: false, error: "We couldn't place your order. Please try again." };
  }
}

// ---------------------------------------------------------------------------
// Order lookup (track order page and account)
// ---------------------------------------------------------------------------

export type OrderSummary = {
  code: string;
  status: string;
  paymentStatus: string;
  paymentMethod: string;
  total: number;
  deliveryDate: string;
  deliverySlot: string;
  address: string;
  createdAt: string;
  payPath: string | null; // where to pay, for unpaid card orders
  items: { name: string; image: string | null; size: string | null; isEggless: boolean; quantity: number; unitPrice: number }[];
};

async function loadOrders(where: string, params: unknown[]): Promise<OrderSummary[]> {
  const orders = await query<Omit<OrderSummary, "payPath">>(
    `select o.code, o.status, o.payment_status as "paymentStatus", o.payment_method as "paymentMethod",
            o.total, o.delivery_date::text as "deliveryDate", o.delivery_slot as "deliverySlot",
            o.address, o.created_at::text as "createdAt",
            coalesce(json_agg(json_build_object(
              'name', i.name, 'image', i.image, 'size', i.size, 'isEggless', i.is_eggless,
              'quantity', i.quantity, 'unitPrice', i.unit_price) order by i.id)
              filter (where i.id is not null), '[]') as items
       from orders o left join order_items i on i.order_id = o.id
      where ${where}
      group by o.id order by o.created_at desc limit 50`,
    params
  );
  return orders.map((o) => ({
    ...o,
    payPath:
      o.paymentMethod === "online" && o.paymentStatus === "unpaid" && o.status !== "cancelled"
        ? paymentPath(o.code)
        : null,
  }));
}

/** Public lookup: needs both the order number and the email used at checkout. */
export async function trackOrder(code: string, email: string): Promise<OrderSummary | null> {
  const c = String(code ?? "").trim().toUpperCase().replace(/^#?/, "#").slice(0, 20);
  const e = String(email ?? "").trim().toLowerCase().slice(0, 200);
  if (!c || !EMAIL_RE.test(e)) return null;
  const [order] = await loadOrders(`o.code = $1 and lower(o.customer_email) = $2`, [c, e]);
  return order ?? null;
}

/**
 * Orders for the signed-in customer: those placed while signed in, plus guest
 * orders under their email once it is verified. Anyone can register with someone
 * else's address, so an unverified one must never show orders.
 */
export async function getMyOrders(): Promise<OrderSummary[]> {
  const user = await getCurrentUser();
  if (!user) return [];
  return loadOrders(`(o.user_id = $1 or ($3::boolean and lower(o.customer_email) = lower($2)))`, [
    user.id,
    user.email,
    user.emailVerified,
  ]);
}

// ---------------------------------------------------------------------------
// Custom cake requests
// ---------------------------------------------------------------------------

export type CustomCakeInput = {
  name: string;
  email: string;
  phone: string;
  occasion: string;
  shape: string;
  tiers: string;
  flavour: string;
  size: string;
  isEggless: boolean;
  message: string;
  notes: string;
  deliveryDate: string;
  estimate: number;
  referenceImages: string[];
};

export async function submitCustomCake(
  input: CustomCakeInput
): Promise<{ ok: true; code: string } | { ok: false; error: string }> {
  const t = (v: unknown, max = 200) => String(v ?? "").trim().slice(0, max);
  const name = t(input.name, 120);
  const email = t(input.email).toLowerCase();
  const phone = t(input.phone, 30);
  if (name.length < 2) return { ok: false, error: "Please enter your name." };
  if (!EMAIL_RE.test(email)) return { ok: false, error: "Please enter a valid email address." };
  if (!PHONE_RE.test(phone)) return { ok: false, error: "Please enter a valid phone number." };

  const date = t(input.deliveryDate, 10);
  if (date && (!/^\d{4}-\d{2}-\d{2}$/.test(date) || date < isoDay())) {
    return { ok: false, error: "Choose a delivery date from today onwards." };
  }
  // Only accept images uploaded to this store's Blob storage
  const images = (Array.isArray(input.referenceImages) ? input.referenceImages : [])
    .map((u) => t(u, 500))
    .filter((u) => /^https:\/\/[a-z0-9-]+\.public\.blob\.vercel-storage\.com\//i.test(u))
    .slice(0, 5);

  const user = await getCurrentUser().catch(() => null);
  const code = randomCode("#CC", 5);
  try {
    await query(
      `insert into custom_orders (code, user_id, customer_name, customer_email, customer_phone, occasion,
         shape, tiers, flavour, size, is_eggless, message, notes, reference_images, delivery_date, estimate)
       values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16)`,
      [code, user?.id ?? null, name, email, phone, t(input.occasion), t(input.shape), t(input.tiers),
       t(input.flavour), t(input.size), !!input.isEggless, t(input.message, 60), t(input.notes, 2000),
       images, date || null, Number.isFinite(input.estimate) ? Math.round(input.estimate) : null]
    );
    await logActivity({ id: user?.id, name }, "requested custom cake", "custom_order", code);
    metric("bakery.custom_cake.requested", 1);
    return { ok: true, code };
  } catch (err) {
    console.error("submitCustomCake failed", err);
    return { ok: false, error: "We couldn't send your request. Please try again." };
  }
}
