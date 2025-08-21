import fs from "node:fs";
import { PreSanityFlowType } from "./sanity-flow-constants.types";

/**
 * Generates path constants from a PreSanityPathType array and
 * writes them to a TypeScript file.  The constants are uppercase
 * versions of the path names, and their values are the corresponding _ids.
 */
export function generateFlowConstants(flows: PreSanityFlowType[]) {
  const constants: string[] = [];

  // Start the object definition
  constants.push("export const SANITY_FLOW_TEMPLATE_CONSTANTS = {");

  for (const flow of flows) {
    const constantName = flow.name.toUpperCase().replaceAll(/[^A-Z0-9_]/g, "_"); // Convert to uppercase and replace invalid characters with underscores
    constants.push(`  ${constantName}: "${flow._id}",`); // Add each constant as a property
  }

  // Close the object definition and add "as const"
  constants.push("} as const;");

  const outputPath = "./flow.constants.ts";
  const outputString = `${constants.join("\n")}\n`;
  fs.writeFileSync(outputPath, outputString, "utf8");
}
