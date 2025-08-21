import { uuid } from "@sanity/uuid";
import { SanityDocument } from "next-sanity";
import { PathingData } from "../interfaces/seo-data.interface";

export const generatePathingData = (draft: SanityDocument): PathingData => {
  const defaultItem = {
    _key: uuid(),
    header: draft.title || "",
    subHeader: draft.description || "",
    // Set default values for other properties
  };

  // If draft.pathing exists and is correctly formatted, use it
  if (
    draft.pathing &&
    Array.isArray(draft.pathing.pathingItems) &&
    draft.pathing.pathingItems.length > 0
  ) {
    return {
      pathingItems: draft.pathing.pathingItems,
    };
  }

  // Otherwise, return a default pathingData structure with one item
  return {
    pathingItems: [defaultItem],
  };
};
