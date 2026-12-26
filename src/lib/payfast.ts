import "server-only";
import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import { lookup } from "node:dns/promises";
import { BlockList, isIPv4 } from "node:net";

// Payfast custom (redirect) integration: https://developers.payfast.co.za/docs

/** Payfast doesn't process payments below R5. */
export const PAYFAST_MIN_RAND = 5;

type Config = { host: string; site: string; merchantId: string; merchantKey: string; passphrase: string };

/** Null when card payments aren't set up on this deployment. */
export function payfastConfig(): Config | null {
  const mode = process.env.PAYFAST_MODE;
  const merchantId = process.env.PAYFAST_MERCHANT_ID?.trim();
  const merchantKey = process.env.PAYFAST_MERCHANT_KEY?.trim();
  // Required: without a passphrase anyone could forge a valid signature.
  const passphrase = process.env.PAYFAST_PASSPHRASE?.trim();
  if ((mode !== "sandbox" && mode !== "live") || !merchantId || !merchantKey || !passphrase) return null;
  // Sandbox payments are free, so they must never pay for real orders. Only
  // local development and Vercel previews may use the sandbox.
  if (mode === "sandbox" && process.env.NODE_ENV === "production" && process.env.VERCEL_ENV !== "preview") {
    console.error("Payfast is in sandbox mode on the production site; card payments are disabled.");
    return null;
  }
  const site = siteUrl();
  if (!site) {
    // Without it Payfast couldn't tell us about payments customers have made.
    console.error("APP_URL must be set to the site's public https address; card payments are disabled.");
    return null;
  }
  return {
    host: mode === "live" ? "www.payfast.co.za" : "sandbox.payfast.co.za",
    site,
    merchantId,
    merchantKey,
    passphrase,
  };
}

/** Public address of this deployment, or null if unknown. Never taken from request headers, which can be spoofed. */
function siteUrl(): string | null {
  const vercelHost =
    process.env.VERCEL_ENV === "production"
      ? process.env.VERCEL_PROJECT_PRODUCTION_URL
      : process.env.VERCEL_BRANCH_URL || process.env.VERCEL_URL;
  const url = process.env.APP_URL?.trim() || (vercelHost ? `https://${vercelHost}` : "");
  if (process.env.NODE_ENV !== "production") return (url || "http://localhost:3000").replace(/\/+$/, "");
  return url.startsWith("https://") ? url.replace(/\/+$/, "") : null;
}

/** Matches PHP's urlencode(), which Payfast uses: upper-case hex, spaces as "+". */
const encode = (value: string) =>
  encodeURIComponent(value)
    .replace(/[!'()*~]/g, (c) => `%${c.charCodeAt(0).toString(16).toUpperCase()}`)
    .replace(/%20/g, "+");

const toParamString = (pairs: [string, string][]) => pairs.map(([k, v]) => `${k}=${encode(v)}`).join("&");

const sign = (paramString: string, passphrase: string) =>
  createHash("md5").update(`${paramString}&passphrase=${encode(passphrase)}`).digest("hex");

function safeEqual(a: string, b: string) {
  const x = Buffer.from(a);
  const y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
}

// ---------------------------------------------------------------------------
// Payment page links
// ---------------------------------------------------------------------------

// Order numbers are guessable, so links to an order's payment page carry a MAC.
const orderMac = (ref: string, secret: string) =>
  createHmac("sha256", secret).update(`order-payment:${ref}`).digest("base64url");

/** Path of the page where a customer can pay for an order or see its payment status. */
export function paymentPath(orderCode: string): string | null {
  const config = payfastConfig();
  if (!config) return null;
  const ref = orderCode.replace(/^#/, "");
  return `/payment/${ref}.${orderMac(ref, config.passphrase)}`;
}

/** The order code a payment link was issued for, or null if the link isn't genuine. */
export function orderCodeFromToken(token: string): string | null {
  const config = payfastConfig();
  const [ref, mac, extra] = token.split(".");
  if (!config || !ref || !mac || extra !== undefined) return null;
  return safeEqual(mac, orderMac(ref, config.passphrase)) ? `#${ref}` : null;
}

// ---------------------------------------------------------------------------
// Sending the customer to Payfast
// ---------------------------------------------------------------------------

export type PayfastPayment = { action: string; fields: [string, string][] };

/** The signed form that takes a customer to Payfast to pay for an order in full. */
export function createPayfastPayment(order: {
  code: string;
  total: number;
  customerName: string;
  customerEmail: string;
}): PayfastPayment | null {
  const config = payfastConfig();
  const path = paymentPath(order.code);
  if (!config || !path || order.total < PAYFAST_MIN_RAND) return null;

  const { site } = config;
  const ref = order.code.replace(/^#/, "");
  const [first, ...rest] = order.customerName.trim().split(/\s+/);
  // Payfast checks the signature in exactly this order. Blank values are left out.
  const all: [string, string][] = [
    ["merchant_id", config.merchantId],
    ["merchant_key", config.merchantKey],
    ["return_url", `${site}${path}?returned=1`],
    ["cancel_url", `${site}${path}?cancelled=1`],
    ["notify_url", `${site}/api/payfast/notify`],
    ["name_first", first.slice(0, 100)],
    ["name_last", rest.join(" ").slice(0, 100)],
    ["email_address", order.customerEmail.length <= 100 ? order.customerEmail : ""],
    ["m_payment_id", ref],
    ["amount", order.total.toFixed(2)],
    ["item_name", `Sandton Bakery order ${ref}`],
  ];
  const fields = all.map(([k, v]): [string, string] => [k, v.trim()]).filter(([, v]) => v !== "");
  return {
    action: `https://${config.host}/eng/process`,
    fields: [...fields, ["signature", sign(toParamString(fields), config.passphrase)]],
  };
}

// ---------------------------------------------------------------------------
// Payment notifications (ITN)
// ---------------------------------------------------------------------------

const PAYFAST_HOSTS = ["www.payfast.co.za", "sandbox.payfast.co.za", "w1w.payfast.co.za", "w2w.payfast.co.za"];

// Published under "Ports and IP addresses" in the Payfast docs.
const payfastIps = new BlockList();
payfastIps.addSubnet("197.97.145.144", 28);
payfastIps.addSubnet("41.74.179.192", 27);
payfastIps.addSubnet("102.216.36.0", 28);
payfastIps.addSubnet("102.216.36.128", 28);
payfastIps.addAddress("144.126.193.139");

async function isPayfastIp(ip: string): Promise<boolean> {
  if (!isIPv4(ip)) return false;
  if (payfastIps.check(ip)) return true;
  const found = await Promise.all(PAYFAST_HOSTS.map((h) => lookup(h, { all: true, family: 4 }).catch(() => [])));
  return found.flat().some((a) => a.address === ip);
}

export type NotificationCheck =
  | { ok: true; data: URLSearchParams }
  | { ok: false; reason: "not_configured" | "signature" | "merchant" | "source_ip" | "not_confirmed" };

/**
 * Checks that a notification is genuine. The caller still has to compare the
 * amount with the order. Throws if Payfast can't be reached to confirm it.
 */
export async function verifyNotification(body: string, sourceIp: string | null): Promise<NotificationCheck> {
  const config = payfastConfig();
  if (!config) return { ok: false, reason: "not_configured" };

  const data = new URLSearchParams(body);
  const pairs = [...data.entries()];
  const end = pairs.findIndex(([k]) => k === "signature");
  // The signature must come last: anything after it would be unsigned.
  if (end < 1 || end !== pairs.length - 1) return { ok: false, reason: "signature" };
  const signed = pairs.slice(0, end);
  if (new Set(signed.map(([k]) => k)).size !== signed.length) return { ok: false, reason: "signature" };
  const paramString = toParamString(signed);
  if (!safeEqual(pairs[end][1], sign(paramString, config.passphrase))) return { ok: false, reason: "signature" };

  if (data.get("merchant_id") !== config.merchantId) return { ok: false, reason: "merchant" };

  // Only Vercel's own header is trustworthy. On other hosts this check is skipped, and the
  // secret passphrase, the amount check and Payfast's own confirmation below have to do.
  if (process.env.VERCEL && !(await isPayfastIp(sourceIp ?? ""))) return { ok: false, reason: "source_ip" };

  const res = await fetch(`https://${config.host}/eng/query/validate`, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: paramString,
    cache: "no-store",
    signal: AbortSignal.timeout(10_000),
  });
  if (!res.ok) throw new Error(`Payfast validation returned HTTP ${res.status}`);
  return (await res.text()).trim() === "VALID" ? { ok: true, data } : { ok: false, reason: "not_confirmed" };
}
