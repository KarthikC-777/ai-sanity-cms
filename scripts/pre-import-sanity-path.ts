import { Command } from "commander";
import * as dotenv from "dotenv";
import { generatePathConstants } from "./generate-sanity-path-constants";
import { querySanityPathTypes } from "./query-sanity-path-constants";

dotenv.config();
const program = new Command();

program
  .option("--dataset <name>", "specify the Sanity dataset to use (required)")
  .parse();

const params = program.opts();

// eslint-disable-next-line unicorn/prefer-top-level-await
(async () => {
  const sanityPath = await querySanityPathTypes({ dataset: params.dataset });
  if (!sanityPath) {
    throw new Error("Failed to query screen definitions");
  }

  generatePathConstants(sanityPath);
})();
