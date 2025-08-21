import { defineField, defineType } from "sanity";

export default defineType({
  name: "formField",
  type: "document",
  title: "Form Field",
  fields: [
    defineField({
      name: "label",
      title: "Label",
      type: "string",
      group: "",
      validation: (rule) => rule.required().max(150),
    }),
    defineField({
      name: "placeholder",
      title: "Placeholder",
      type: "string",
      group: "",
      validation: (rule) => rule.max(150),
    }),
    defineField({
      name: "type",
      title: "Type",
      type: "string",
      group: "",
      validation: (rule) => rule.required().max(150),
    }),
    defineField({
      name: "value",
      title: "Value",
      type: "string",
      group: "",
      validation: (rule) => rule.max(150),
    }),
  ],
});
