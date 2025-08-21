import { defineField, defineType } from "sanity";
import { SquareIcon } from "@sanity/icons";

export default defineType({
  name: "template",
  type: "document",
  title: "Flow Template",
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
      options: { source: "name" },
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "screens",
      title: "Screens",
      description: "Collection of screens used for this template",
      type: "array",
      of: [{ type: "flowScreen" }],
    }),
  ],
});
