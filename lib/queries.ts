import { groq } from "next-sanity";

// Prices are only selected when the caller passes $showPrices = true (signed-in, approved user).
// For everyone else they never leave Sanity, so they can't leak through any server output.
// Every product query therefore needs { showPrices } in its params — see lib/catalog.ts.
const PRICE_FIELDS = `$showPrices == true => { price, discountValue }`;

const PRODUCT_FIELDS = `
  _id, name, slug, category, gender,
  isDiscount, ${PRICE_FIELDS},
  isFeatured, images, createdAt, stock
`;

export const ALL_PRODUCTS_QUERY = groq`
  *[_type == "product"] | order(createdAt desc) { ${PRODUCT_FIELDS} }
`;

export const NEW_ARRIVALS_QUERY = groq`
  *[_type == "product"] | order(createdAt desc) [0..7] { ${PRODUCT_FIELDS} }
`;

export const FEATURED_PRODUCTS_QUERY = groq`
  *[_type == "product" && isFeatured == true] | order(createdAt desc) [0..7] { ${PRODUCT_FIELDS} }
`;

export const SALE_PRODUCTS_QUERY = groq`
  *[_type == "product" && isDiscount == true] | order(createdAt desc) { ${PRODUCT_FIELDS} }
`;

export const CATEGORY_PRODUCTS_QUERY = groq`
  *[_type == "product" && category == $category] | order(createdAt desc) { ${PRODUCT_FIELDS} }
`;

export const PRODUCT_BY_SLUG_QUERY = groq`
  *[_type == "product" && slug.current == $slug][0] {
    _id, name, slug, category, gender, description,
    isDiscount, ${PRICE_FIELDS},
    images, sizes, stock, isFeatured, createdAt
  }
`;

export const ALL_SLUGS_QUERY = groq`
  *[_type == "product" && defined(slug.current)] { "slug": slug.current }
`;
