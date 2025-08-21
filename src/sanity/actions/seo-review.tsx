import { ChevronDownIcon } from "@sanity/icons";
import imageUrlBuilder from "@sanity/image-url";
import {
  Box,
  Button,
  Card,
  Dialog,
  Heading,
  Label,
  Stack,
  Text,
  TextInput,
} from "@sanity/ui";
import Image from "next/image";
import React, { ChangeEvent, useEffect, useState } from "react";
import { ImageAsset, SEOData } from "../interfaces/seo-data.interface";
import { client } from "../lib/client";
import {
  fetchContainerImageByID,
  fetchContainerImages,
  uploadImageAsset,
} from "../util/image.utils";
import { SanityDocument } from "next-sanity";

interface SEOReviewProps {
  open: boolean;
  onClose: () => void;
  seoValues: SEOData;
  setSeoValues: (values: SEOData) => void;
  onPushMetadata: () => void;
  onSaveReview: () => void;
  draft: SanityDocument | undefined;
}

const SEOReview = ({
  open,
  onClose,
  seoValues,
  setSeoValues,
  onPushMetadata,
  onSaveReview,
  draft,
}: SEOReviewProps) => {
  const builder = imageUrlBuilder(client);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [assets, setAssets] = useState<any[]>([]);
  const [showImageSelector, setShowImageSelector] = useState(false);
  const [selectedImageUrl, setSelectedImageUrl] = useState<string>("");

  useEffect(() => {
    const loadAssets = async () => {
      const results: ImageAsset[] = await fetchContainerImages(draft?._id);

      // Deduplicate by _id
      const uniqueAssets: typeof results = [];
      for (const current of results) {
        if (!uniqueAssets.some((asset) => asset._id === current._id)) {
          uniqueAssets.push(current);
        }
      }

      setAssets(uniqueAssets || []);
    };
    loadAssets();
  }, [draft?._id]);

  const handleFileUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const container = await uploadImageAsset(file);
    if (!container) return;

    setSeoValues({
      ...seoValues,
      openGraph: {
        ...seoValues.openGraph,
        photo: {
          _type: "reference",
          _ref: container.photo.image.asset._ref,
          containerId: container._id,
          containerName: container.name,
        },
      },
    });

    setAssets((prev) => [container, ...prev]);
  };

  useEffect(() => {
    const fetchImageUrl = async () => {
      const ref = seoValues.openGraph?.photo?._ref;

      if (!ref) {
        setSelectedImageUrl("");
        return;
      }

      if (ref.startsWith("image-")) {
        // Use the existing ref directly
        const url = builder
          .image({ _type: "sanity.imageAsset", _id: ref })
          .width(300)
          .url();
        setSelectedImageUrl(url);
      } else {
        // Call your async function to fetch the asset by ID
        const asset = await fetchContainerImageByID(ref);
        if (asset && asset[0]._id) {
          const url = builder
            .image({ _type: "sanity.imageAsset", _id: asset[0]._id })
            .width(300)
            .url();
          setSelectedImageUrl(url);
        } else {
          setSelectedImageUrl("");
        }
      }
    };

    fetchImageUrl();
  }, [builder, seoValues.openGraph?.photo?._ref]);

  // eslint-disable-next-line unicorn/no-null
  if (!open) return null;
  return (
    <div>
      {/* Meta Fields */}
      <Box marginBottom={4}>
        <Stack space={4} marginBottom={4}>
          <Heading as={"h2"} marginHeight={2}>
            SEO Metadata
          </Heading>
          <Text muted>
            Make sure all of the required Metadata fields are completed.
          </Text>
        </Stack>
        <Stack space={4}>
          <Box marginTop={2}>
            <Box marginBottom={2}>
              <Label
                size={2}
                style={{
                  color: seoValues?.metaTitle ? `white` : `red`,
                }}
              >
                Meta Title
              </Label>
            </Box>
            <TextInput
              type="text"
              value={seoValues?.metaTitle || ""}
              onChange={(e) =>
                setSeoValues({
                  ...seoValues,
                  metaTitle: (e.target as HTMLInputElement).value,
                })
              }
            />
          </Box>
          <Box marginTop={2}>
            <Box marginBottom={2}>
              <Label
                size={2}
                style={{
                  color: seoValues?.metaDescription ? `white` : `red`,
                }}
              >
                Meta Description
              </Label>
            </Box>
            <TextInput
              type="text"
              value={seoValues?.metaDescription || ""}
              onChange={(e) =>
                setSeoValues({
                  ...seoValues,
                  metaDescription: (e.target as HTMLInputElement).value,
                })
              }
            />
          </Box>
          <Box marginTop={2}>
            <Box marginBottom={2}>
              <Label
                size={2}
                style={{
                  color: seoValues?.openGraph?.title ? `white` : `red`,
                }}
              >
                Open Graph Title
              </Label>
            </Box>
            <TextInput
              type="text"
              value={seoValues.openGraph?.title || ""}
              onChange={(e) =>
                setSeoValues({
                  ...seoValues,
                  openGraph: {
                    ...seoValues.openGraph,
                    title: (e.target as HTMLInputElement).value,
                  },
                })
              }
            />
          </Box>
          <Box marginTop={2}>
            <Box marginBottom={2}>
              <Label
                size={2}
                style={{
                  color: seoValues?.openGraph?.description ? `white` : `red`,
                }}
              >
                Open Graph Description
              </Label>
            </Box>
            <TextInput
              type="text"
              value={seoValues.openGraph?.description || ""}
              onChange={(e) =>
                setSeoValues({
                  ...seoValues,
                  openGraph: {
                    ...seoValues.openGraph,
                    description: (e.target as HTMLInputElement).value,
                  },
                })
              }
            />
          </Box>
        </Stack>
        <Box marginTop={2}>
          <Button mode={`ghost`} fontSize={1} onClick={onPushMetadata}>
            Auto Set SEO
          </Button>
        </Box>
      </Box>

      {/* Open Graph Image Selector */}
      <Box marginTop={2}>
        <Box marginBottom={2}>
          <Label
            size={2}
            style={{
              color: seoValues?.openGraph?.photo?._ref ? `white` : `red`,
            }}
          >
            Open Graph Image
          </Label>
        </Box>
        <Box marginBottom={4} marginTop={2}>
          <Button
            icon={ChevronDownIcon}
            mode={`ghost`}
            text={
              seoValues.openGraph?.photo?._ref ? "Change Image" : "Select Image"
            }
            onClick={() => setShowImageSelector(true)}
          />
        </Box>

        {showImageSelector && (
          <Dialog
            header="Select an image"
            id="image-selector-dialog"
            onClose={() => setShowImageSelector(false)}
            width={1}
          >
            <Box padding={4}>
              <Stack space={4}>
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "repeat(4, 1fr)",
                    gap: "16px",
                  }}
                >
                  {assets.map((asset) => {
                    const url = asset._id.startsWith("image-")
                      ? builder
                          .image({ _type: "sanity.imageAsset", _id: asset._id })
                          .width(100)
                          .height(100)
                          .fit("crop")
                          .url()
                      : selectedImageUrl;

                    const filename = asset.containerName || "Unnamed image";

                    return (
                      <Card
                        key={asset._id}
                        padding={2}
                        radius={2}
                        shadow={1}
                        style={{
                          cursor: "pointer",
                          display: "flex",
                          flexDirection: "column",
                          height: "100%",
                        }}
                        onClick={() => {
                          setSeoValues({
                            ...seoValues,
                            openGraph: {
                              ...seoValues.openGraph,
                              photo: {
                                _type: "reference",
                                _ref: asset._id,
                                containerId: asset.containerId,
                                containerName: asset.containerName,
                              },
                            },
                          });
                          setShowImageSelector(false);
                        }}
                      >
                        <div
                          style={{
                            display: "flex",
                            flexDirection: "column",
                            height: "100%",
                          }}
                        >
                          <div
                            style={{
                              width: "100%",
                              height: "120px",
                              position: "relative",
                              marginBottom: "8px",
                            }}
                          >
                            <Image
                              src={url}
                              alt={filename}
                              title={filename}
                              width={100}
                              height={100}
                              style={{
                                width: "100%",
                                height: "100%",
                                objectFit: "cover",
                                borderRadius: "4px",
                              }}
                              unoptimized
                            />
                          </div>
                          <div
                            style={{
                              padding: "0 4px",
                            }}
                          >
                            <p
                              style={{
                                margin: 0,
                                fontSize: "12px",
                                lineHeight: "1.2",
                                overflow: "hidden",
                                textOverflow: "ellipsis",
                                display: "-webkit-box",
                                WebkitLineClamp: 2,
                                WebkitBoxOrient: "vertical",
                              }}
                              title={filename}
                            >
                              {filename}
                            </p>
                          </div>
                        </div>
                      </Card>
                    );
                  })}
                </div>
                <Box marginBottom={4} marginTop={2}>
                  <Text>Upload new image:</Text>
                  <Box marginBottom={4} marginTop={2}>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleFileUpload}
                    />
                  </Box>
                </Box>
                <Button
                  text="Close"
                  onClick={() => setShowImageSelector(false)}
                />
              </Stack>
            </Box>
          </Dialog>
        )}
      </Box>

      {selectedImageUrl && (
        <Box marginBottom={4}>
          <Card padding={2} radius={2} shadow={1} tone="positive">
            <Text>Selected Image Preview:</Text>
            <Image
              src={selectedImageUrl}
              alt="OG Image"
              style={{ marginTop: 8, maxWidth: "100%" }}
              width={300}
              height={200}
              unoptimized
            />
          </Card>
        </Box>
      )}

      <Box display="flex">
        <Box>
          <Button tone={`primary`} onClick={onSaveReview}>
            Save SEO
          </Button>
        </Box>
        <Box marginLeft={2}>
          <Button mode={`ghost`} onClick={onClose}>
            Close
          </Button>
        </Box>
      </Box>
    </div>
  );
};

export default SEOReview;
