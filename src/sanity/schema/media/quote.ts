import { defineField, defineType } from "sanity";

export default defineType({
  name: "quote",
  type: "object",
  title: "Quote",
  fields: [
    defineField({
      name: "text",
      title: "Text",
      type: "text",
      validation: (rule) => rule.required().max(500),
    }),
    defineField({
      name: "credit",
      title: "Credit",
      type: "string",
    }),
    defineField({
      name: "source",
      title: "Source",
      type: "string",
    }),
    defineField({
      name: "url",
      title: "URL",
      type: "reference",
      to: { type: "link" },
      options: {
        disableNew: false,
      },
    }),
    defineField({
      name: "person",
      title: "Person",
      type: "reference",
      to: { type: "person" },
      options: {
        disableNew: false,
      },
    }),
  ],
});
