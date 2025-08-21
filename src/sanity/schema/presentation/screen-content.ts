import { defineType, Reference } from "sanity";
import { SquareIcon } from "@sanity/icons";
import { Collection } from "../../../../sanity.types";

export default defineType({
  name: "screenContent",
  type: "object",
  title: "Screen Content",
  icon: SquareIcon,
  preview: {
    select: {
      screen: "variant.screen.name",
      variant: "variant.variant",
      screenType: "variant.type.name",
    },
    prepare(selection) {
      const { screen, variant, screenType } = selection;
      return {
        subtitle: `${variant}`,
        title: `${screen} - ${screenType}`,
      };
    },
  },
  fields: [
    {
      name: "variant",
      title: "Screen Variant",
      type: "reference",
      to: { type: "variant" },
      options: {
        disableNew: true,
        filter: async ({
          document,
          getClient,
        }: {
          document: Collection;
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          getClient: any;
        }) => {
          const client = getClient({ apiVersion: "2025-02-10" });
          const screenVariants = await client.fetch(
            `*[_id == "${document.template?._ref}"]{
              screens[]{
                variants[]{
                  _ref
                }
              }
            }
            `,
          );
          const variantIds = screenVariants
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            .flatMap((v: any) => v.screens.map((s: any) => s.variants))
            .flat();
          return {
            filter:
              screenVariants.length > 0
                ? // eslint-disable-next-line @typescript-eslint/no-explicit-any
                  `_id in [${variantIds.map((s: any) => `"${s._ref}"`)}]`
                : "",
          };
        },
      },
    },
    {
      name: "content",
      title: "Content",
      type: "array",
      of: [
        {
          type: "reference",
          to: { type: "container" },
          options: {
            disableNew: true,
            filter: async ({
              document,
              getClient,
              parentPath,
            }: {
              // eslint-disable-next-line @typescript-eslint/no-explicit-any
              document: any;
              // eslint-disable-next-line @typescript-eslint/no-explicit-any
              getClient: any;
              // eslint-disable-next-line @typescript-eslint/no-explicit-any
              parentPath: any;
            }) => {
              const contentIds = document?.content?.map(
                (c: Reference) => `"${c._ref.toString()}"`,
              );
              const client = getClient({ apiVersion: "2025-02-10" });
              // eslint-disable-next-line @typescript-eslint/no-explicit-any
              const docKey: any = parentPath[0];
              // eslint-disable-next-line @typescript-eslint/no-explicit-any
              const secondKey: any = parentPath[1];
              const flowScreens = document[docKey][secondKey];
              const flowContent = new Set(
                flowScreens
                  // eslint-disable-next-line @typescript-eslint/no-explicit-any
                  .flatMap((s: any) => s.content)
                  // eslint-disable-next-line @typescript-eslint/no-explicit-any
                  .map((c: any) => `"${c._ref}"`),
              );
              const screenContent = flowScreens.find(
                // eslint-disable-next-line @typescript-eslint/no-explicit-any
                (d: any) => d._key === parentPath[2]._key,
              );
              const variants = await client.fetch(
                `*[_id == "${screenContent?.variant?._ref}"]{
                  containers[]{
                      ...medium
                  }              
                }
            `,
              );
              const variantMedia = [
                ...new Set(
                  variants
                    // eslint-disable-next-line @typescript-eslint/no-explicit-any
                    .flatMap((v: any) =>
                      // eslint-disable-next-line @typescript-eslint/no-explicit-any
                      v.containers.map((c: any) => `"${c._ref}"`),
                    ),
                ),
              ];
              return {
                // eslint-disable-next-line @typescript-eslint/no-explicit-any
                filter: `_id in [${contentIds.filter((i: any) => !flowContent.has(i))}] && references(${variantMedia})`,
              };
            },
          },
        },
      ],
    },
  ],
});
