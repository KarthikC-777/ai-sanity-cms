import fs from "node:fs";
import { pascalCase } from "case-anything";
import { Slug } from "../sanity.types";
import { PreBundleScreenType } from "./screen-type.types";

type Item = {
  slug: string;
  name: string;
};

type Data = (Item & {
  types?: (Item & {
    variants?: Item[];
  })[];
})[];

/**
 * Generates screen types from the screen.types.json file
 * and writes them to screen.types.ts file.
 * The generated file contains TypeScript types for screen values,
 * screen types, and screen type variants.
 */
export function generateScreenTypes(screenTypes: PreBundleScreenType[]) {
  // Container for the output
  const output: string[] = [];

  // Type items
  const typeItems: Item[] = [];
  // Variant items
  const variantItems: Item[] = [];

  const data: Data = getItemArray(
    screenTypes.sort((a, b) => {
      // Sort the screens by slug
      return a.slug.current.localeCompare(b.slug.current);
    }),
  );

  // ScreenValue
  output.push(getExportString("ScreenValue", data));

  // ScreenType
  for (const [screenIndex, screen] of data.entries()) {
    const types = screenTypes[screenIndex].types;
    if (types) {
      screen.types = getItemArray(
        types.sort((a, b) => {
          // Sort the types by slug
          return a.slug.current.localeCompare(b.slug.current);
        }),
      );

      const typeName = `${screen.name}ScreenType`;
      typeItems.push({ slug: typeName, name: typeName });
      output.push("\n", getExportString(typeName, screen.types));

      // ScreenTypeVariant
      for (const [typeIndex, type] of screen.types.entries()) {
        const variants = types[typeIndex].variants;
        if (variants) {
          type.variants = getItemArray(
            variants.sort((a, b) => {
              // Sort the variants by slug, but put "default" at the first
              if (b.slug.current === "default") return 1;
              return a.slug.current.localeCompare(b.slug.current);
            }),
          );

          if (typeIndex === 0) {
            output.push("\n");
          }

          const variantName = `${screen.name}Screen${type.name}TypeVariant`;
          variantItems.push({ slug: variantName, name: variantName });
          output.push(getExportString(variantName, type.variants));
        }
      }
    }
  }

  output.push(
    "\n",
    getExportString("ScreenValueType", typeItems, true),
    "\n",
    getExportString("ScreenValueVariant", variantItems, true),
  );

  // Write to a file
  const outputPath = "./screen.types.ts";
  const outputString = `${output.join("\n")}\n`;
  fs.writeFileSync(outputPath, outputString, "utf8");
}

/**
 * Returns an array of items with slug and name properties
 */
function getItemArray(items: { slug: Slug }[]): Item[] {
  return items
    .map((item) => {
      const slug = item.slug.current;
      if (!slug) return;
      const name = pascalCase(slug);
      return { slug, name };
    })
    .filter(Boolean) as Item[];
}

/**
 * Returns a string that represents the export statement for a type
 * @example Of non empty items
 * ```typescript
 * getExportString("ScreenValue", [
 *   { slug: "home", name: "Home" },
 *   { slug: "about", name: "About" },
 *   { slug: "contact", name: "Contact" },
 * ]);
 * ```
 * ...becomes...
 * ```typescript
 * // screen.types.ts
 * export type ScreenValue = "home" | "about" | "contact";
 * ```
 *
 * @example of empty items
 * ```typescript
 * getExportString("ScreenValue", []);
 * ```
 * ...becomes...
 * ```typescript
 * // screen.types.ts
 * export type ScreenValue = unknown;
 * ```
 */
function getExportString(
  name: string,
  items: Item[],
  isType?: boolean,
): string {
  const typeIdentifier = `${name}`;
  const typeDefinition =
    (items?.length ?? 0) === 0
      ? // If there are no items, return the type as unknown
        "unknown"
      : `${items.map((item) => (isType ? item.slug : `"${item.slug}"`)).join(" | ")}`;
  return `export type ${typeIdentifier} = ${typeDefinition};`;
}
