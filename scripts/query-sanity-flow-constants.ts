import { ClientConfig, createClient, SanityClient } from "@sanity/client";

import { clientSettings } from "../src/sanity/lib/client";
import { GET_SANITY_FLOW } from "../src/sanity/lib/queries";
import { PreSanityFlowType } from "./sanity-flow-constants.types";

export async function querySanityFlowTypes(
  settings: Pick<ClientConfig, "dataset">,
): Promise<PreSanityFlowType[] | undefined> {
  let client: SanityClient;
  let sanityFlowDefinitions: PreSanityFlowType[];
  try {
    client = createClient({
      ...clientSettings,
      ...settings,
      // Use published perspective to get the latest screen definitions
      perspective: "published",
    });
    sanityFlowDefinitions =
      await client.fetch<PreSanityFlowType[]>(GET_SANITY_FLOW);
  } catch (error) {
    // eslint-disable-next-line no-console
    console.error(error);
    return undefined;
  }
  return sanityFlowDefinitions;
}
