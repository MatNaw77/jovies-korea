import 'server-only'
import { createClient } from 'next-sanity'

import { apiVersion, dataset, projectId } from '../env'

// Server-only: product prices are fetched here, so this client must never run in the browser.
// With a PRIVATE dataset (required so prices can't be read straight from the Sanity API),
// SANITY_API_READ_TOKEN must be a "Viewer" token from sanity.io/manage → API → Tokens.
export const readToken = process.env.SANITY_API_READ_TOKEN || undefined

export const client = createClient({
  projectId,
  dataset,
  apiVersion,
  useCdn: true,
  token: readToken,
})
