/* eslint-disable unicorn/no-null */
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
import { SanityDocument } from "next-sanity";
import Image from "next/image";
// eslint-disable-next-line @typescript-eslint/no-unused-vars
import React, { ChangeEvent, useEffect, useState } from "react";
import { PathingData, PathingItem } from "../interfaces/seo-data.interface";
import { client } from "../lib/client";
import {
  fetchContainerImageByID,
  fetchContainerImages,
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  uploadImageAsset,
} from "../util/image.utils";

interface PathingDialogProps {
  open: boolean;
  onClose: () => void;
  pathingValues: PathingData;
  setPathingValues: (values: PathingData) => void;
  onPushPathingMetadata: () => void;
  onSavePathing: () => void;
  draft: SanityDocument | undefined;
}

const builder = imageUrlBuilder(client);

const PathingDialog = ({
  open,
  onClose,
  pathingValues,
  setPathingValues,
  onPushPathingMetadata,
  onSavePathing,
  draft,
}: PathingDialogProps) => {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [assets, setAssets] = useState<any[]>([]);

  const [selectorIndex, setSelectorIndex] = useState<number | null>(null);
  const [previews, setPreviews] = useState<string[]>(
    pathingValues.pathingItems.map(() => ""),
  );

  useEffect(() => {
    fetchContainerImages(draft?._id).then((all) => {
      const uniq: typeof all = [];
      for (const a of all) {
        if (!uniq.some((u) => u._id === a._id)) uniq.push(a);
      }
      setAssets(uniq);
    });
  }, [draft?._id]);

  useEffect(() => {
    Promise.all(
      pathingValues.pathingItems.map(async (item) => {
        const ref = item.photo?._ref;
        if (!ref) return "";
        if (ref.startsWith("image-")) {
          return (
            builder
              .image({ _type: "sanity.imageAsset", _id: ref })
              .width(300)
              .url() || ""
          );
        }
        const r = await fetchContainerImageByID(ref);
        if (r?.[0]?._id) {
          return (
            builder
              .image({ _type: "sanity.imageAsset", _id: r[0]._id })
              .width(300)
              .url() || ""
          );
        }
        return "";
      }),
    ).then((urls) => setPreviews(urls));
  }, [pathingValues.pathingItems]);

  const updateItem = (
    index: number,
    patch: Partial<Pick<PathingItem, "header" | "subHeader" | "photo">>,
  ) => {
    const items = [...pathingValues.pathingItems];
    items[index] = { ...items[index], ...patch };
    setPathingValues({ ...pathingValues, pathingItems: items });
  };

  const handleHeaderChange = (index: number, value: string) => {
    const updatedPathingItems = [...pathingValues.pathingItems];
    updatedPathingItems[index] = {
      ...updatedPathingItems[index],
      header: value,
    };
    setPathingValues({ ...pathingValues, pathingItems: updatedPathingItems });
  };

  const handleSubHeaderChange = (index: number, value: string) => {
    const updatedPathingItems = [...pathingValues.pathingItems];
    updatedPathingItems[index] = {
      ...updatedPathingItems[index],
      subHeader: value,
    };
    setPathingValues({ ...pathingValues, pathingItems: updatedPathingItems });
  };

  if (!open) return null;
  return (
    <div>
      {pathingValues.pathingItems.map((item, index) => (
        <Box key={item._key} marginBottom={4}>
          <Stack space={4} marginBottom={4}>
            <Heading as={"h2"} marginHeight={2}>
              Pathing Item
            </Heading>
            <Text muted>
              Create a pathing item for this collection for recirculation.
            </Text>
          </Stack>
          <Stack space={4}>
            <Box marginTop={2}>
              <Box marginBottom={2}>
                <Label
                  size={2}
                  style={{
                    color: item.header ? `white` : `red`,
                  }}
                >
                  Header
                </Label>
              </Box>
              <TextInput
                type="text"
                value={item.header}
                onChange={(e) =>
                  handleHeaderChange(
                    index,
                    (e.target as HTMLInputElement).value,
                  )
                }
              />
            </Box>

            {/* Sub Header */}
            <Box marginTop={3}>
              <Box marginBottom={2}>
                <Label
                  size={2}
                  style={{
                    color: item.subHeader ? `white` : `red`,
                  }}
                >
                  Sub Header
                </Label>
              </Box>
              <Box marginTop={2}>
                <TextInput
                  type="text"
                  value={item.subHeader}
                  onChange={(e) =>
                    handleSubHeaderChange(
                      index,
                      (e.target as HTMLInputElement).value,
                    )
                  }
                />
              </Box>
            </Box>
            <Box>
              <Button
                fontSize={1}
                padding={2}
                mode={`ghost`}
                onClick={onPushPathingMetadata}
                disabled={!draft}
              >
                Auto Set Pathing
              </Button>
            </Box>

            <Box>
              <Box marginBottom={2}>
                <Label
                  size={2}
                  style={{
                    color: item.photo?._ref ? `white` : `red`,
                  }}
                >
                  Image
                </Label>
              </Box>
              <Box marginTop={2}>
                <Button
                  mode={`ghost`}
                  text={
                    item.photo?._ref ? "Change existing" : "Select existing"
                  }
                  onClick={() => setSelectorIndex(index)}
                />
              </Box>
            </Box>
            {/*<Box marginTop={3}>
              <Text>Or upload new image:</Text>
              <Box marginBottom={4} marginTop={2}>
                <input
                  type="file"
                  accept="image/*"
                  onChange={async (e: ChangeEvent<HTMLInputElement>) => {
                    const file = e.target.files?.[0];
                    if (!file) return;
                    const asset = await uploadImageAsset(file);
                    if (!asset) return;
                    setAssets((prev) => [asset, ...prev]);
                    updateItem(index, {
                      photo: {
                        _type: "reference",
                        _ref: asset.photo.image.asset._ref,
                        containerId: asset._id,
                        containerName: asset.name,
                      },
                    });
                  }}
                />
              </Box>
            </Box>*/}
          </Stack>

          {previews[index] && (
            <Box marginTop={2}>
              <Card padding={2} radius={2} shadow={1} tone="positive">
                <Image
                  src={previews[index]}
                  width={300}
                  height={200}
                  alt={`Preview ${index + 1}`}
                  style={{ maxWidth: "100%" }}
                  unoptimized
                />
              </Card>
            </Box>
          )}

          {selectorIndex === index && (
            <Dialog
              header="Select an image"
              id={`selector-${index}`}
              width={1}
              onClose={() => setSelectorIndex(null)}
            >
              <Box padding={4}>
                <Stack space={4}>
                  <div
                    style={{
                      display: "grid",
                      gridTemplateColumns: "repeat(4, 1fr)",
                      gap: 16,
                    }}
                  >
                    {assets.map((asset) => {
                      const thumb = asset._id.startsWith("image-")
                        ? builder
                            .image({
                              _type: "sanity.imageAsset",
                              _id: asset._id,
                            })
                            .width(100)
                            .height(100)
                            .fit("crop")
                            .url()
                        : previews[index];
                      const name = asset.containerName || "Unnamed";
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
                            updateItem(index, {
                              photo: {
                                _type: "reference",
                                _ref: asset._id,
                                containerId: asset.containerId,
                                containerName: asset.containerName,
                              },
                            });

                            setSelectorIndex(null);
                          }}
                        >
                          <div
                            style={{
                              width: "100%",
                              height: 120,
                              position: "relative",
                              marginBottom: 8,
                            }}
                          >
                            <Image
                              src={thumb}
                              alt={name}
                              width={100}
                              height={100}
                              style={{
                                objectFit: "cover",
                                borderRadius: 4,
                              }}
                              unoptimized
                            />
                          </div>
                          <p
                            style={{
                              margin: 0,
                              fontSize: 12,
                              lineHeight: 1.2,
                              overflow: "hidden",
                              textOverflow: "ellipsis",
                              display: "-webkit-box",
                              WebkitLineClamp: 2,
                              WebkitBoxOrient: "vertical",
                            }}
                            title={name}
                          >
                            {name}
                          </p>
                        </Card>
                      );
                    })}
                  </div>
                  <Button text="Close" onClick={() => setSelectorIndex(null)} />
                </Stack>
              </Box>
            </Dialog>
          )}
        </Box>
      ))}

      {/* Actions */}
      <Box display="flex" marginTop={4}>
        <Box>
          <Button
            tone={`primary`}
            fontSize={1}
            padding={2}
            onClick={onSavePathing}
          >
            Save Pathing
          </Button>
        </Box>
        <Box marginLeft={2}>
          <Button mode={`ghost`} fontSize={1} padding={2} onClick={onClose}>
            Close
          </Button>
        </Box>
      </Box>
    </div>
  );
};

export default PathingDialog;
