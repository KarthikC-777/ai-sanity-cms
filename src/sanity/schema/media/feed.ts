import { defineField, defineType } from "sanity";

export default defineType({
  name: "feed",
  type: "document",
  title: "Feed",
  fields: [
    defineField({
      name: "name",
      title: "Name",
      type: "string",
      validation: (rule) => rule.max(150),
    }),
    defineField({
      name: "group",
      title: "Group By Collection",
      type: "boolean",
    }),
    defineField({
      name: "maxItems",
      title: "Max Items",
      type: "number",
    }),
    defineField({
      name: "type",
      title: "Type",
      type: "string",
      options: {
        list: [
          { title: "Content", value: "content" },
          { title: "Jobs", value: "job" },
          { title: "Services", value: "service" },
          { title: "Partners", value: "partner" },
        ],
      },
    }),
    defineField({
      name: "sections",
      title: "Sections",
      type: "array",
      of: [
        {
          type: "reference",
          to: { type: "path" },
          options: {
            disableNew: (): boolean => true,
            filter: undefined,
          },
        },
      ],
    }),
    defineField({
      name: "collections",
      title: "Collections",
      type: "array",
      of: [
        {
          type: "reference",
          to: { type: "collection" },
          options: {
            disableNew: (): boolean => true,
            filter: undefined,
          },
        },
      ],
    }),
    defineField({
      name: "links",
      title: "Links",
      type: "array",
      of: [
        {
          type: "reference",
          to: { type: "link" },
          options: {
            disableNew: (): boolean => true,
            filter: undefined,
          },
        },
      ],
    }),
    defineField({
      name: "media",
      title: "Media",
      type: "array",
      of: [
        {
          type: "reference",
          to: { type: "medium" },
          options: {
            disableNew: (): boolean => true,
            filter: undefined,
          },
        },
      ],
    }),
    defineField({
      name: "companies",
      title: "Companies",
      type: "array",
      of: [
        {
          type: "reference",
          to: { type: "company" },
          options: {
            disableNew: (): boolean => true,
            filter: undefined,
          },
        },
      ],
    }),
    defineField({
      name: "tags",
      title: "Tags",
      type: "array",
      of: [
        {
          type: "reference",
          to: { type: "tag" },
          options: {
            disableNew: (): boolean => true,
            filter: undefined,
          },
        },
      ],
    }),
  ],
});
