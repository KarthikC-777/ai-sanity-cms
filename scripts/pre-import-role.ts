import { Command } from "commander";
import * as dotenv from "dotenv";
import { generateRolePermissions } from "./generate-role-permission";
import { queryRoleTypes } from "./query-roles-types";

dotenv.config();
const program = new Command();

program
  .option("--dataset <name>", "specify the Sanity dataset to use (required)")
  .parse();

const params = program.opts();

// eslint-disable-next-line unicorn/prefer-top-level-await
(async () => {
  const roleDefinitions = await queryRoleTypes({ dataset: params.dataset });
  if (!roleDefinitions) {
    throw new Error("Failed to query screen definitions");
  }

  generateRolePermissions(roleDefinitions);
})();
