import "server-only";
import { revalidateTag } from "next/cache";
import type { TAGS } from "@/lib/catalog";

/**
 * Tells the shop that cached data changed. The next visitor may still see the
 * old version while the new one is prepared.
 *
 * Don't use updateTag here: dropping the cache outright makes the product
 * pages fail with a 500 (NEXT_STATIC_GEN_BAILOUT) until the server restarts.
 */
export function refreshShop(tag: (typeof TAGS)[keyof typeof TAGS]) {
  revalidateTag(tag, "max");
}
