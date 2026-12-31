#!/bin/sh
# Builds the site as a zip for the "sandton-bakery" Lambda function (Lambda Web Adapter).
# Usage: scripts/lambda/build.sh <output.zip>
set -eu
OUT=$1
cd "$(dirname "$0")/../.."
LAMBDA_BUILD=1 npx next build
PKG=.next/standalone
rm -rf "$PKG/.next/static" "$PKG/public"
cp -R .next/static "$PKG/.next/static"
cp -R public "$PKG/public"
cp scripts/lambda/run.sh "$PKG/run.sh"
chmod 755 "$PKG/run.sh"
# Settings live on the function, never in the package.
find "$PKG" -name '.env*' -not -path '*/node_modules/*' -delete
# Mac-only image binaries are useless on Lambda, and the image optimizer is off.
rm -rf "$PKG"/node_modules/@img/sharp-*darwin*
rm -f "$OUT"
(cd "$PKG" && zip -qry - .next node_modules public package.json run.sh server.js) > "$OUT"
