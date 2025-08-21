import { defineField, defineType } from "sanity";
import { SquareIcon } from "@sanity/icons";

export default defineType({
  name: "screen",
  type: "document",
  title: "Screen",
  icon: SquareIcon,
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
      name: "description",
      title: "Description",
      type: "string",
      description: "Provide a brief functional description.",
      hidden: false,
      validation: (rule) => rule.required().max(500),
    }),
  ],
});
