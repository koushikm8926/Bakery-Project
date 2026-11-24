import { handleUpload, type HandleUploadBody } from "@vercel/blob/client";
import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/session";
import { can } from "@/lib/roles";

const IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp", "image/avif"];

// Issues short-lived Blob upload tokens.
//  - "custom-cakes/…" : anyone, for reference photos on the custom cake form (5 MB, images only)
//  - "products/…", "banners/…" : staff with product / offer permissions (10 MB)
export async function POST(request: Request) {
  const body = (await request.json()) as HandleUploadBody;
  try {
    const json = await handleUpload({
      body,
      request,
      onBeforeGenerateToken: async (pathname) => {
        if (pathname.startsWith("custom-cakes/")) {
          return { allowedContentTypes: IMAGE_TYPES, maximumSizeInBytes: 5 * 1024 * 1024, addRandomSuffix: true };
        }
        const user = await getCurrentUser();
        const allowed =
          (pathname.startsWith("products/") && can(user?.role, "products")) ||
          (pathname.startsWith("banners/") && can(user?.role, "offers"));
        if (!allowed) throw new Error("Not allowed to upload here");
        return { allowedContentTypes: IMAGE_TYPES, maximumSizeInBytes: 10 * 1024 * 1024, addRandomSuffix: true };
      },
    });
    return NextResponse.json(json);
  } catch (error) {
    return NextResponse.json({ error: (error as Error).message }, { status: 400 });
  }
}
