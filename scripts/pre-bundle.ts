import * as dotenv from "dotenv";
import { Command } from "commander";
import { generateScreenTypes } from "./generate-screen-types";
import { queryScreenTypes } from "./query-screen-types";

dotenv.config();
const program = new Command();

program
  .option("--dataset <name>", "specify the Sanity dataset to use (required)")
  .parse();

const params = program.opts();

// eslint-disable-next-line unicorn/prefer-top-level-await
(async () => {
  const screenDefinitions = await queryScreenTypes({ dataset: params.dataset });
  if (!screenDefinitions) {
    throw new Error("Failed to query screen definitions");
  }

  generateScreenTypes(screenDefinitions);
})();
