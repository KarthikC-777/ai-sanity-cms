import { client } from "../../../lib/client";
import {
  COLLECTION_CONTENT_DETAIL_QUERY,
  COLLECTION_CONTENT_DETAIL_QUERY_BY_ID,
  COLLECTIONS_BY_PATH_REF__QUERY,
} from "../../../lib/queries";
import {
  CollectionInterface,
  ContentInterface,
} from "../interfaces/collection.interface";

export const fetchAllCollections = async (): Promise<CollectionInterface[]> => {
  const responses: CollectionInterface[] = await client.fetch(
    COLLECTION_CONTENT_DETAIL_QUERY,
  );

  for (const response of responses) {
    if (response.contentDetails?.length > 0) {
      response.contentDetails = await Promise.all(
        response.contentDetails.map(async (contentDetails) => {
          return flattenSpecificImageFields(contentDetails);
        }),
      );
    }
  }

  return responses;
};

export const fetchCollectionByCollectionId = async (
  collectionId: string,
): Promise<CollectionInterface[]> => {
  const responses: CollectionInterface[] = await client.fetch(
    COLLECTION_CONTENT_DETAIL_QUERY_BY_ID,
    {
      _id: collectionId,
    },
  );

  for (const response of responses) {
    if (response.contentDetails?.length > 0) {
      response.contentDetails = await Promise.all(
        response.contentDetails.map(async (contentDetails) => {
          return flattenSpecificImageFields(contentDetails);
        }),
      );
    }
  }

  return responses;
};

async function flattenSpecificImageFields(
  content: ContentInterface,
): Promise<ContentInterface> {
  if (!content) {
    return content;
  }

  // Flatten quote fields
  if (content.quote) {
    const { quote } = content;

    if (quote.url?.image?.image?.asset) {
      const { asset } = quote.url.image.image;
      quote.url.image = { ...quote.url.image, asset, image: undefined };
    }

    if (quote.image?.image?.asset) {
      const { asset } = quote.image.image;
      quote.image = { ...quote.image, asset, image: undefined };
    }

    if (quote.secondaryImage?.image?.asset) {
      const { asset } = quote.secondaryImage.image;
      quote.secondaryImage = {
        ...quote.secondaryImage,
        asset,
        image: undefined,
      };
    }

    if (quote.person?.image?.image?.asset) {
      const { asset } = quote.person.image.image;
      quote.person.image = { ...quote.person.image, asset, image: undefined };
    }
  }

  // Flatten photo field
  if (content.photo?.image?.asset) {
    const { asset } = content.photo.image;
    content.photo = { ...content.photo, asset, image: undefined };
  }

  // Flatten metric link image
  if (content.metric?.link?.image?.image?.asset) {
    const { asset } = content.metric.link.image.image;
    content.metric.link.image = {
      ...content.metric.link.image,
      asset,
      image: undefined,
    };
  }

  // Flatten converter social images
  if (content.converter?.social && Array.isArray(content.converter.social)) {
    await Promise.all(
      content.converter.social.map(async (social) => {
        if (social.image?.image?.asset) {
          const { asset } = social.image.image;
          social.image = { ...social.image, asset, image: undefined };
        }
      }),
    );
  }

  // Flatten converter cta image
  if (content.converter?.cta?.image?.image?.asset) {
    const { asset } = content.converter.cta.image.image;
    content.converter.cta.image = {
      ...content.converter.cta.image,
      asset,
      image: undefined,
    };
  }

  return content;
}

export const fetchAllCollectionByPath = async (
  pathRef: string,
): Promise<CollectionInterface[]> => {
  const query = COLLECTIONS_BY_PATH_REF__QUERY;
  const responses: CollectionInterface[] = await client.fetch(query, {
    pathRef: pathRef,
  });
  return responses;
};

export const deleteCollection = async (collectionId: string) => {
  // Deleting the published version
  await client.delete(collectionId);

  // Deleting the draft version (if it exists)
  const draftId = `drafts.${collectionId}`;
  await client.delete(draftId);
};

export const deleteAllCollectionByPath = async (
  pathRef: string,
): Promise<boolean> => {
  try {
    const collections = await fetchAllCollectionByPath(pathRef);

    if (collections.length === 0) {
      return false;
    }

    for (const collection of collections) {
      // eslint-disable-next-line no-console
      console.log("Deleting collection:", collection._id);
      await deleteCollection(collection._id);
      await new Promise((resolve) => setTimeout(resolve, 100));
    }

    return true;
  } catch (error) {
    // eslint-disable-next-line no-console
    console.error("Error deleting content:", error);
    throw new Error("Failed to delete content");
  }
};
