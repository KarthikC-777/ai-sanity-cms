"use client";
import { Box, Grid } from "@sanity/ui";
import { SanityDocument } from "next-sanity";
import React from "react";
import { Iframe } from "sanity-plugin-iframe-pane";
import { Collection, Container } from "../../../sanity.types";
import { getCollectionUrl, getContainerUrl } from "../struct/document-urls";

interface PreviewPaneProps {
  containerValue?: Container;
  collectionValue?: Collection;
}

const PreviewPane: React.FC<PreviewPaneProps> = ({
  containerValue,
  collectionValue,
}) => {
  const displayValue = (collectionValue || containerValue) as SanityDocument;
  return (
    <>
      <Grid>
        {displayValue && (
          <Box
            style={{
              width: "100%",
              height: "60vh",
            }}
          >
            <Iframe
              document={{
                displayed: displayValue,
                draft: displayValue,
                // eslint-disable-next-line unicorn/no-null
                published: null,
              }}
              options={{
                url: async () => {
                  if (collectionValue) {
                    return getCollectionUrl(collectionValue);
                  }
                  if (containerValue) return getContainerUrl(containerValue);
                },
                reload: {
                  button: true,
                },
              }}
            />
          </Box>
        )}
      </Grid>
    </>
  );
};

export default PreviewPane;
