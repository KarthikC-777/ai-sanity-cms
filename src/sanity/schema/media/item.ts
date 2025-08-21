import { defineField, defineType } from "sanity";
import { Collection } from "../../../../sanity.types";

export default defineType({
  name: "item",
  type: "object",
  title: "Item",
  fields: [
    defineField({
      name: "header",
      title: "Header",
      type: "string",
      group: "",
      validation: (rule) => rule.max(150),
    }),

    defineField({
      name: "subHeader",
      title: "Sub Header",
      type: "string",
      group: "",
      validation: (rule) => rule.max(150),
    }),

    defineField({
      name: "text",
      title: "Text",
      type: "string",
      group: "",
      validation: (rule) => rule.max(240),
    }),

    defineField({
      name: "index",
      title: "Index",
      type: "number",
    }),
    {
      name: "photo",
      title: "Photo",
      type: "reference",
      to: { type: "container" },
      options: {
        filter: ({ document }: { document: Collection }) => {
          return {
            filter: `defined(photo) && _id in [${document.content?.map((s) => `"${s._ref}"`)}]`,
          };
        },
      },
    },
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
      name: "taxonomies",
      title: "Taxonomies",
      type: "array",
      of: [
        {
          name: "Company",
          type: "reference",
          to: { type: "company" },
        },
        {
          name: "Industry",
          type: "reference",
          to: { type: "industry" },
        },
        {
          name: "Service",
          type: "reference",
          to: { type: "service" },
        },
        {
          name: "Deliverable",
          type: "reference",
          to: { type: "deliverable" },
        },
      ],
    }),
  ],
});
