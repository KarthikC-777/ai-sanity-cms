import { defineField, defineType } from "sanity";

export default defineType({
  name: "fileAsset",
  type: "object",
  title: "File Asset",
  fields: [
    defineField({
      name: "resourceTitle",
      title: "Resource Title",
      type: "string",
      group: "",
      validation: (rule) => rule.required().max(200),
    }),

    defineField({
      name: "resourceName",
      title: "Resource Name",
      type: "string",
      group: "",
      validation: (rule) => rule.required().max(200),
    }),

    defineField({
      name: "file",
      title: "File",
      type: "file",
      options: {
        accept: ".pdf, .csv",
      },
    }),
  ],
});
