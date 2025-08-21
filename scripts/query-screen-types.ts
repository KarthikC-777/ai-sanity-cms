import { ClientConfig, createClient, SanityClient } from "@sanity/client";

import { clientSettings } from "../src/sanity/lib/client";
import { GET_SCREEN_DEFINITIONS } from "../src/sanity/lib/queries";
import { PreBundleScreenType } from "./screen-type.types";

export async function queryScreenTypes(
  settings: Pick<ClientConfig, "dataset">,
): Promise<PreBundleScreenType[] | undefined> {
  let client: SanityClient;
  let screenDefinitions: PreBundleScreenType[];
  try {
    client = createClient({
      ...clientSettings,
      ...settings,
      // Use published perspective to get the latest screen definitions
      perspective: "published",
    });
    screenDefinitions = await client.fetch<PreBundleScreenType[]>(
      GET_SCREEN_DEFINITIONS,
    );
  } catch (error) {
    // eslint-disable-next-line no-console
    console.error(error);
    return undefined;
  }
  return screenDefinitions;
}
