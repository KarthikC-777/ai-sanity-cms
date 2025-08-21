import { defineType } from "sanity";
import { SquareIcon } from "@sanity/icons";

export default defineType({
  name: "flowScreen",
  type: "object",
  title: "Flow Screen",
  icon: SquareIcon,
  preview: {
    select: {
      screen: "type.screen.name",
      screenType: "type.name",
    },
    prepare(selection) {
      const { screen, screenType } = selection;
      return {
        title: `${screen} - ${screenType}`,
      };
    },
  },
  fields: [
    {
      name: "type",
      title: "Screen Type",
      type: "reference",
      to: { type: "screenType" },
      validation: (rule) => rule.required(),
      options: {
        disableNew: true,
      },
    },
    {
      name: "variants",
      title: "Variants",
      type: "array",
      description:
        "Must include at least one Variant. Select all that may apply.",
      of: [
        {
          type: "reference",
          to: { type: "variant" },
          options: {
            disableNew: true,
            filter: ({ document, parentPath }) => {
              // eslint-disable-next-line @typescript-eslint/no-explicit-any
              const prop: any = parentPath[0];
              // eslint-disable-next-line @typescript-eslint/no-explicit-any
              const key: any = parentPath[1];
              const arr: [] = document[prop as string] as [];
              // eslint-disable-next-line @typescript-eslint/no-explicit-any
              const element: any = arr.find((a: any) => a._key === key._key);
              return {
                filter: `references("${element?.type._ref}")`,
              };
            },
          },
        },
      ],
      validation: (rule) => rule.required(),
    },
    {
      name: "required",
      title: "Required",
      type: "boolean",
    },
    {
      name: "limit",
      title: "Limit",
      type: "number",
      description:
        "The number of this type of screen that can appear in this Flow.",
      initialValue: 1,
    },
    {
      name: "max",
      title: "Max",
      type: "number",
    },
  ],
});
