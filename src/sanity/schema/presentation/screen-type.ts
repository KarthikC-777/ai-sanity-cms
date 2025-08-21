import { defineField, defineType } from "sanity";
import { SquareIcon } from "@sanity/icons";

export default defineType({
  name: "screenType",
  type: "document",
  title: "Screen Type",
  icon: SquareIcon,
  preview: {
    select: {
      screen: "screen.name",
      type: "name",
    },
    prepare(selection) {
      const { screen, type } = selection;
      return {
        title: type,
        subtitle: screen,
      };
    },
  },
  fields: [
    defineField({
      name: "name",
      title: "Name",
      type: "string",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "slug",
      title: "Slug",
      type: "slug",
      options: {
        source: "name",
      },
    }),
    defineField({
      name: "screen",
      title: "Screen",
      type: "reference",
      to: { type: "screen" },
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "description",
      title: "Description",
      type: "string",
      description: "Provide a brief functional description.",
      hidden: false,
      validation: (rule) => rule.required().max(500),
    }),
  ],
});
