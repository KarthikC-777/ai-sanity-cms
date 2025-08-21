import fs from "node:fs";
import { PreRoleType } from "./role-definition.types";

/**
 * This is a utility type that serves the pre-bundle script.
 * We named it differently to avoid confusion with the types
 */

export function generateRolePermissions(roleDefinitions: PreRoleType[]) {
  const output: string[] = [];

  // Flatten all rolePermissions to extract roles
  const roles = roleDefinitions
    .flatMap((r) => r.rolePermissions.map((p) => p.role))
    .filter((v, i, a) => a.indexOf(v) === i)
    .sort((a, b) => a.localeCompare(b));

  output.push(getStringUnionExport("UserRole", roles));

  // Generate RolePermissionMap type stub (based on disableNew per role)
  const mapEntries: string[] = [];

  for (const def of roleDefinitions) {
    for (const perm of def.rolePermissions) {
      // turn the disableNew fields into a stringified array
      const disableNewArray = perm.disableNew
        .map((field) => `"${field}"`)
        .join(", ");

      mapEntries.push(`${perm.role}: { disableNew: [${disableNewArray}] }`);
    }
  }

  output.push(
    `export const RolePermissionMap = {\n  ${mapEntries.join(",\n  ")}\n};`,
  );

  const outputPath = "./role-permissions.const.ts";
  const outputString = `${output.join("\n\n")}\n`;
  fs.writeFileSync(outputPath, outputString, "utf8");
}

function getStringUnionExport(name: string, values: string[]): string {
  if (values.length === 0) return `export type ${name} = unknown;`;
  return `export type ${name} = ${values.map((v) => `"${v}"`).join(" | ")};`;
}
