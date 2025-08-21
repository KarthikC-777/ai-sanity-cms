import { defineField, defineType } from "sanity";

export default defineType({
  name: "link",
  type: "document",
  title: "Link",
  fields: [
    defineField({
      name: "name",
      title: "Name",
      type: "string",
      validation: (rule) => rule.required().max(150),
    }),
    defineField({
      name: "header",
      title: "Header",
      type: "string",
      validation: (rule) => rule.max(200),
    }),

    defineField({
      name: "label",
      title: "Label",
      type: "string",
      validation: (rule) => rule.max(200),
    }),

    defineField({
      name: "url",
      title: "URL",
      type: "string",
    }),
    defineField({
      name: "description",
      title: "Description",
      type: "string",
      hidden: false,
      validation: (rule) => rule.required().max(500),
    }),
    defineField({
      name: "icon",
      title: "Icon",
      type: "string",
      validation: (rule) => rule.max(200),
    }),
    defineField({
      name: "photo",
      title: "Photo",
      type: "reference",
      to: { type: "container" },
      options: {
        filter: "defined(photo)",
      },
    }),
  ],
});
