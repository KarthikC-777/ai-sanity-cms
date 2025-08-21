import { defineField, defineType } from "sanity";

export default defineType({
  name: "form",
  type: "document",
  title: "Form",
  fields: [
    defineField({
      name: "name",
      title: "Name",
      type: "string",
      group: "",
      validation: (rule) => rule.required().max(150),
    }),
    defineField({
      name: "description",
      title: "Description",
      type: "text",
      validation: (rule) => rule.max(500),
    }),
    defineField({
      name: "fields",
      title: "Fields",
      type: "array",
      of: [
        {
          type: "reference",
          to: { type: "formField" },
          options: {
            disableNew: false,
          },
        },
      ],
    }),
    defineField({
      name: "action",
      title: "Action",
      type: "string",
      group: "",
      validation: (rule) => rule.required().max(150),
    }),
  ],
});
