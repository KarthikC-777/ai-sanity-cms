import { defineField, defineType } from "sanity";
import { TagIcon } from "@sanity/icons";

export default defineType({
  name: "path",
  type: "document",
  title: "Path",
  icon: TagIcon,
  fields: [
    defineField({
      name: "name",
      title: "Name",
      type: "string",
      validation: (rule) => rule.required().max(150),
    }),
    defineField({
      name: "level",
      title: "Level",
      type: "string",
      options: {
        list: ["L0", "L1", "L2"],
      },
    }),
    defineField({
      name: "nav",
      title: "Nav Position",
      type: "number",
    }),
    defineField({
      name: "parent",
      title: "Parent",
      type: "reference",
      to: { type: "path" },
      options: {
        disableNew: true,
      },
    }),
    defineField({
      name: "path",
      title: "Path",
      type: "string",
      validation: (rule) => rule.max(150),
    }),
    defineField({
      name: "description",
      title: "Description",
      type: "string",
      hidden: false,
      validation: (rule) => rule.required().max(500),
    }),
  ],
});
