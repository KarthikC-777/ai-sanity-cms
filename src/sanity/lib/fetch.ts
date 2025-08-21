import type { ClientPerspective, QueryParams } from "next-sanity";

import { client } from "./client";
import { token } from "./token";

export async function sanityFetch<QueryResponse>({
  query,
  params = {},
  perspective = "previewDrafts",
  stega = perspective === "previewDrafts",
}: {
  query: string;
  params?: QueryParams;
  perspective?: Omit<ClientPerspective, "raw">;
  stega?: boolean;
}) {
  return client.fetch<QueryResponse>(query, params, {
    stega,
    perspective: "previewDrafts",
    token,
    useCdn: false,
    next: { revalidate: 0 },
  });
}
