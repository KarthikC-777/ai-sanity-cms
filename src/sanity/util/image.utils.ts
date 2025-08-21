import { SANITY_CONSTANTS_ID } from "../constants";
import { ImageAsset, PhotoDocument } from "../interfaces/seo-data.interface";
import { client } from "../lib/client";

export const uploadImageAsset = async (file: File) => {
  // eslint-disable-next-line unicorn/no-null
  if (!file) return null;

  const asset = await client.assets.upload("image", file, {
    filename: file.name,
    contentType: file.type,
  });

  return client.create({
    _type: "container",
    name: asset._id,
    medium: {
      _type: "reference",
      _ref: SANITY_CONSTANTS_ID.DEVELOP.PHOTO,
    },
    photo: {
      name: asset._id,
      alt: asset.originalFilename,
      _type: "image",
      image: {
        asset: {
          _type: "reference",
          _ref: asset._id,
        },
      },
    },
  });
};

export const fetchImageAssets = async () => {
  return client.fetch(`*[_type == "sanity.imageAsset"] | order(_createdAt desc) {
    _id,
    originalFilename
  }`);
};

const containerImageQuery = (filter = "") => `
  *[_type == "container"${filter}]{
    _id,
    name,
    photo{
      image{
        asset->{
          _id,
          url,
          originalFilename
        }
      }
    }
  }
`;

const transformContainerResults = (results: PhotoDocument[]): ImageAsset[] => {
  return results
    .filter((container) => container.photo?.image?.asset)
    .map((container) => ({
      _id: container.photo?.image?.asset?._id,
      originalFilename: container.photo?.image?.asset?.originalFilename,
      url: container.photo?.image?.asset?.url,
      containerId: container._id,
      containerName: container.name,
    }));
};

export const fetchContainerImages = async (
  col: string | undefined,
): Promise<ImageAsset[]> => {
  try {
    const results = await client.fetch(
      containerImageQuery(
        ` && defined(photo) && _id in *[_id=="${col?.replace("drafts.", "")}"].content[]._ref`,
      ),
    );
    return transformContainerResults(results);
  } catch (error) {
    // eslint-disable-next-line no-console
    console.error("Error fetching container images:", error);
    return [];
  }
};
export const fetchContainerImageByID = async (containerID: string) => {
  try {
    const results = await client.fetch(
      containerImageQuery(` && _id == "${containerID}"`),
    );
    return transformContainerResults(results);
  } catch (error) {
    // eslint-disable-next-line no-console
    console.error("Error fetching container image by ID:", error);
    return [];
  }
};
