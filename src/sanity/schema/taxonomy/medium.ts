import { defineField, defineType } from "sanity";
import { TagIcon } from "@sanity/icons";

export default defineType({
  name: "medium",
  type: "document",
  title: "Medium",
  icon: TagIcon,
  fields: [
    defineField({
      name: "title",
      title: "Title",
      type: "string",
      validation: (rule) => rule.max(200),
    }),
    defineField({
      name: "name",
      title: "Name",
      type: "string",
      validation: (rule) => rule.required().max(150),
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
