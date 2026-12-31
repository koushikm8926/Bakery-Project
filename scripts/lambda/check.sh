#!/bin/sh
# Read-only checks of a running copy of the site.
# Usage: check.sh <base-url> [public-host]   (public-host is sent as x-forwarded-host)
B=$1; H=${2:-}; F=0
t() { want=$1; name=$2; shift 2; got=$(curl -s -m 25 -o /dev/null -w '%{http_code} %{redirect_url}' "$@"); case "$got" in $want) echo "ok   $name";; *) echo "FAIL $name: wanted $want, got $got"; F=1;; esac; }
for p in / /shop /products/chocolate-truffle-cake /cart /checkout /custom-cake /login /admin/login /icon.png /images/logo.png; do t "200 " "$p" "$B$p"; done
t "307 */admin/login" "admin needs sign-in" "$B/admin"
css=$(curl -s "$B/" | grep -oE '/_next/static/[^"]+\.css' | head -1); t "200 " "stylesheet" "$B$css"
if [ -n "$H" ]; then
  t "307 */admin" "admin address opens portal" -H "x-forwarded-host: admin.$H" "$B/"
  t "307 https://www.$H/shop" "admin address sends shop to www" -H "x-forwarded-host: admin.$H" "$B/shop"
  t "400 " "sign-in accepted from own site" -X POST -H "x-forwarded-host: www.$H" -H "origin: https://www.$H" -d '{}' "$B/api/auth/session"
  t "403 " "sign-in blocked from other sites" -X POST -H "x-forwarded-host: www.$H" -H "origin: https://evil.example" -d '{}' "$B/api/auth/session"
fi
exit $F
