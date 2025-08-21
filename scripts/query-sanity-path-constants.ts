import { ClientConfig, createClient, SanityClient } from "@sanity/client";

import { clientSettings } from "../src/sanity/lib/client";
import { GET_SANITY_PATHS } from "../src/sanity/lib/queries";
import { PreSanityPathType } from "./sanity-path-constants.types";

export async function querySanityPathTypes(
  settings: Pick<ClientConfig, "dataset">,
): Promise<PreSanityPathType[] | undefined> {
  let client: SanityClient;
  let sanityPathDefinitions: PreSanityPathType[];
  try {
    client = createClient({
      ...clientSettings,
      ...settings,
      // Use published perspective to get the latest screen definitions
      perspective: "published",
    });
    sanityPathDefinitions =
      await client.fetch<PreSanityPathType[]>(GET_SANITY_PATHS);
  } catch (error) {
    // eslint-disable-next-line no-console
    console.error(error);
    return undefined;
  }
  return sanityPathDefinitions;
}
