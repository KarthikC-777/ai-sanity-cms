import { defineField, defineType } from "sanity";

export default defineType({
  name: "metric",
  type: "object",
  title: "Metric",
  fields: [
    defineField({
      name: "prefix",
      title: "Prefix",
      type: "string",
      group: "",
      validation: (rule) => rule.max(150),
    }),

    defineField({
      name: "value",
      title: "Value",
      type: "string",
      group: "",
      validation: (rule) => rule.required().max(150),
    }),

    defineField({
      name: "suffix",
      title: "Suffix",
      type: "string",
      group: "",
      validation: (rule) => rule.max(150),
    }),

    defineField({
      name: "name",
      title: "Name",
      type: "string",
      group: "",
      validation: (rule) => rule.required().max(200),
    }),

    defineField({
      name: "label",
      title: "Label",
      type: "string",
      group: "",
      validation: (rule) => rule.max(150),
    }),
    defineField({
      name: "link",
      title: "Link",
      type: "reference",
      to: { type: "link" },
      options: {
        disableNew: false,
      },
    }),
  ],
});
