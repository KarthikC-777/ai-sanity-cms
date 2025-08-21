import { Slug } from "@sanity/types";

/**
 * This is a utility type that serves the pre-bundle script.
 * We named it differently to avoid confusion with the types
 */
export type PreBundleScreenType = {
  slug: Slug;
  types?: {
    slug: Slug;
    variants?: {
      slug: Slug;
    }[];
  }[];
};
