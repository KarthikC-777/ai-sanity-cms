import { defineField, defineType } from "sanity";
import { HighlightIcon } from "@sanity/icons";

export default defineType({
  name: "theme",
  type: "document",
  title: "Theme",
  icon: HighlightIcon,
  fields: [
    defineField({
      name: "name",
      title: "Name",
      type: "string",
      validation: (rule) => rule.required().max(150),
    }),
    // fields.basic("value", "Value", "string"),
    defineField({
      name: "value",
      title: "Value",
      type: "string",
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
