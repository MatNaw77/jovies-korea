import "server-only";
import { createClient } from "@sanity/client";
import { sanityDataset, sanityProjectId } from "./images";

// Uploads product photos from the admin panel to the Sanity image CDN.
// Needs an Editor token, so it must never run in the browser.
const token = process.env.SANITY_API_WRITE_TOKEN;

const client = createClient({
  projectId: sanityProjectId,
  dataset: sanityDataset,
  apiVersion: "2025-10-10",
  useCdn: false,
  token,
});

/** Uploads one image and returns its asset id (e.g. "image-<hash>-600x750-png"). */
export async function uploadImage(data: Buffer, filename: string, contentType: string): Promise<string> {
  if (!sanityProjectId || !token) throw new Error("Missing NEXT_PUBLIC_SANITY_PROJECT_ID or SANITY_API_WRITE_TOKEN");
  const asset = await client.assets.upload("image", data, { filename, contentType });
  return asset._id;
}
