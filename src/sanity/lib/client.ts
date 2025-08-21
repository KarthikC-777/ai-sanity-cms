import { createClient, ClientConfig } from "@sanity/client";

import { apiVersion, dataset, projectId, useCdn, token } from "../env";

export const clientSettings: ClientConfig = {
  apiVersion,
  dataset,
  projectId,
  token,
  useCdn,
  perspective: "previewDrafts",
  stega: {
    enabled: false,
    studioUrl: "/studio",
  },
};
export const client = createClient(clientSettings);
