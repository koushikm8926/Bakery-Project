/**
 * The host the visitor's browser used. Behind CloudFront, `host` is the
 * origin's own name and the public one is in `x-forwarded-host`.
 */
export function requestHost(headers: Headers): string | null {
  return headers.get("x-forwarded-host")?.split(",")[0].trim() || headers.get("host");
}
