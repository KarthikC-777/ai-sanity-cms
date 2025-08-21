import { defineField, defineType } from "sanity";
import { SquareIcon } from "@sanity/icons";

export default defineType({
  name: "variant",
  type: "document",
  title: "Screen Variant",
  icon: SquareIcon,
  preview: {
    select: {
      screen: "screen.name",
      type: "type.name",
      variant: "variant",
    },
    prepare(selection) {
      const { screen, type, variant } = selection;
      return {
        title: variant,
        subtitle: `${screen} - ${type}`,
      };
    },
  },
  fields: [
    defineField({
      name: "screen",
      title: "Screen",
      type: "reference",
      to: { type: "screen" },
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "type",
      title: "Type",
      type: "reference",
      to: { type: "screenType" },
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "variant",
      title: "Variant",
      description: "Name of the element being created",
      type: "string",
      validation: (rule) => rule.required().max(150),
    }),
    defineField({
      name: "slug",
      title: "Slug",
      type: "slug",
      options: {
        source: "variant",
      },
      group: "",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "description",
      title: "Description",
      type: "string",
      description:
        "Provide a brief description of this particular screen element.",
      hidden: false,
      validation: (rule) => rule.required().max(500),
    }),
    defineField({
      name: "containers",
      title: "Container Definitions",
      description: "List of Container elements needed for the Screen Variant",
      type: "array",
      of: [
        {
          type: "element",
        },
      ],
    }),
  ],
});
