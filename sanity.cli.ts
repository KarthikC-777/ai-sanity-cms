/* eslint-disable unicorn/import-style */
/* eslint-disable unicorn/prefer-module */
import { resolve } from "node:path";
import { defineCliConfig } from "sanity/cli";

const ID = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID;
const DATASET = process.env.NEXT_PUBLIC_SANITY_DATASET;

export default defineCliConfig({
  api: {
    projectId: ID,
    dataset: DATASET,
  },
  vite: {
    resolve: {
      alias: {
        "@": resolve(__dirname, "./src"),
        "@sanity/api/modules": resolve(__dirname, "./src/sanity/modules"),
        "@sanity/hooks": resolve(__dirname, "./src/sanity/hooks"),
        "@sanity/components": resolve(__dirname, "./src/sanity/components"),
        "@sanity/interfaces": resolve(__dirname, "./src/sanity/interfaces"),
        "@sanity/utils": resolve(__dirname, "./src/sanity/util"),
        "@sanity/constants": resolve(__dirname, "./src/sanity/constants"),
      },
    },
  },
});
