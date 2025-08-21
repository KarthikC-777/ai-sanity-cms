import { defineField, defineType } from "sanity";

export default defineType({
  name: "converter",
  type: "object",
  title: "Converter",
  fields: [
    defineField({
      name: "header",
      title: "Header",
      type: "string",
      group: "",
      validation: (rule) => rule.max(150),
    }),

    defineField({
      name: "subheader",
      title: "Sub Header",
      type: "string",
      group: "",
      validation: (rule) => rule.max(150),
    }),

    defineField({
      name: "description",
      title: "Description",
      type: "string",
      group: "",
      validation: (rule) => rule.max(150),
    }),
    defineField({
      name: "cta",
      title: "CTA",
      type: "reference",
      to: { type: "link" },
      options: {
        disableNew: false,
      },
    }),
    defineField({
      name: "form",
      title: "Form",
      type: "reference",
      to: { type: "form" },
      options: {
        disableNew: false,
      },
    }),
    defineField({
      name: "apiEndpoint",
      title: "API Route",
      type: "string",
      description: "The relative route that the component will call.",
      initialValue: "/api/newsletter",
      validation: (rule) => rule.required().min(1),
    }),
    defineField({
      name: "social",
      title: "Social",
      type: "array",
      of: [
        {
          type: "reference",
          to: { type: "link" },
          options: {
            disableNew: false,
          },
        },
      ],
    }),
    defineField({
      name: "legal",
      title: "Legal",
      type: "text",
      validation: (rule) => rule.max(500),
    }),
  ],
});
