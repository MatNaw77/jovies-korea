import createImageUrlBuilder from "@sanity/image-url";
import type { SanityImageSource } from "@sanity/image-url/lib/types/types";

// Product photos are stored on the Sanity image CDN (cdn.sanity.io). Only image references
// are kept in MongoDB; this builds resized/cropped CDN URLs from them. Safe to use in the browser.
export const sanityProjectId = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID ?? "";
export const sanityDataset = process.env.NEXT_PUBLIC_SANITY_DATASET ?? "production";

const builder = createImageUrlBuilder({ projectId: sanityProjectId, dataset: sanityDataset });

export const urlFor = (source: SanityImageSource) => builder.image(source);
