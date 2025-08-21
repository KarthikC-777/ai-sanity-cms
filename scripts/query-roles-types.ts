import { ClientConfig, createClient, SanityClient } from "@sanity/client";

import { clientSettings } from "../src/sanity/lib/client";
import { GET_ROLE_DEFINITIONS } from "../src/sanity/lib/queries";
import { PreRoleType } from "./role-definition.types";

export async function queryRoleTypes(
  settings: Pick<ClientConfig, "dataset">,
): Promise<PreRoleType[] | undefined> {
  let client: SanityClient;
  let roleDefinitions: PreRoleType[];
  try {
    client = createClient({
      ...clientSettings,
      ...settings,
      // Use published perspective to get the latest screen definitions
      perspective: "published",
    });
    roleDefinitions = await client.fetch<PreRoleType[]>(GET_ROLE_DEFINITIONS);
  } catch (error) {
    // eslint-disable-next-line no-console
    console.error(error);
    return undefined;
  }
  return roleDefinitions;
}
