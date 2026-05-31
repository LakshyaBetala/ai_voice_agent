import type { LeadCandidate } from "../ingest";

const SEARCH_URL = "https://places.googleapis.com/v1/places:searchText";

const FIELD_MASK = [
  "places.id",
  "places.displayName",
  "places.formattedAddress",
  "places.internationalPhoneNumber",
  "places.nationalPhoneNumber",
  "places.types",
  "places.primaryType",
].join(",");

type PlaceResult = {
  id: string;
  displayName?: { text?: string };
  formattedAddress?: string;
  internationalPhoneNumber?: string;
  nationalPhoneNumber?: string;
  types?: string[];
  primaryType?: string;
};

export type PlacesFetchResult = {
  candidates: LeadCandidate[];
  queries: number;
  errors: string[];
};

async function searchOne(
  query: string,
  apiKey: string,
  signal?: AbortSignal,
): Promise<PlaceResult[]> {
  const res = await fetch(SEARCH_URL, {
    method: "POST",
    signal,
    headers: {
      "Content-Type": "application/json",
      "X-Goog-Api-Key": apiKey,
      "X-Goog-FieldMask": FIELD_MASK,
    },
    body: JSON.stringify({
      textQuery: query,
      pageSize: 20,
      regionCode: "IN",
      languageCode: "en",
    }),
  });
  if (!res.ok) {
    const body = await res.text().catch(() => "");
    throw new Error(`places ${res.status}: ${body.slice(0, 200)}`);
  }
  const json = (await res.json()) as { places?: PlaceResult[] };
  return json.places ?? [];
}

/**
 * Run textsearch across every (industry × location) combination and return
 * de-duplicated lead candidates that have a phone number attached. Returns an
 * empty result if GOOGLE_PLACES_API_KEY is unset so callers can degrade
 * gracefully instead of crashing.
 */
export async function fetchPlacesLeads(opts: {
  industries: string[];
  locations: string[];
  maxQueries?: number;
}): Promise<PlacesFetchResult> {
  const apiKey = process.env.GOOGLE_PLACES_API_KEY;
  if (!apiKey) {
    return {
      candidates: [],
      queries: 0,
      errors: ["GOOGLE_PLACES_API_KEY not set"],
    };
  }

  const industries = opts.industries.filter((s) => s.trim());
  const locations = opts.locations.filter((s) => s.trim());
  if (industries.length === 0 || locations.length === 0) {
    return { candidates: [], queries: 0, errors: ["no industries or locations configured"] };
  }

  const maxQueries = opts.maxQueries ?? 30;
  const pairs: { industry: string; location: string }[] = [];
  for (const ind of industries) {
    for (const loc of locations) {
      pairs.push({ industry: ind, location: loc });
    }
  }
  const limited = pairs.slice(0, maxQueries);

  const seen = new Set<string>();
  const candidates: LeadCandidate[] = [];
  const errors: string[] = [];

  for (const p of limited) {
    const query = `${p.industry} in ${p.location}`;
    try {
      const places = await searchOne(query, apiKey);
      for (const pl of places) {
        if (seen.has(pl.id)) continue;
        seen.add(pl.id);
        const phone = pl.internationalPhoneNumber ?? pl.nationalPhoneNumber;
        if (!phone) continue;
        const name = pl.displayName?.text;
        if (!name) continue;
        candidates.push({
          name,
          phone,
          company: name,
          industry: p.industry,
          source: "google_places",
          notes: pl.formattedAddress ?? null,
        });
      }
    } catch (e) {
      errors.push(`${query}: ${(e as Error).message}`);
    }
  }

  return { candidates, queries: limited.length, errors };
}
