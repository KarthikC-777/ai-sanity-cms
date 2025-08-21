import { TagIcon } from "@sanity/icons";
import { defineField, defineType } from "sanity";

export default defineType({
  name: "interest",
  type: "document",
  title: "Interests",
  icon: TagIcon,
  fields: [
    defineField({
      name: "name",
      title: "Name",
      type: "string",
      validation: (rule) => rule.required().max(150),
    }),
    defineField({
      name: "slug",
      title: "Slug",
      type: "slug",
      options: {
        source: "name",
      },
      group: "",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "type",
      title: "Type",
      type: "string",
      hidden: false,
      options: {
        list: [
          { title: "Intent", value: "intent" },
          { title: "Tone", value: "tone" },
        ],
      },
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "description",
      title: "Description",
      type: "string",
      hidden: false,
      validation: (rule) => rule.required().max(500),
    }),
    defineField({
      name: "long",
      title: "Long Description",
      type: "text",
      hidden: false,
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "taxonomies",
      title: "Taxonomies",
      type: "array",
      of: [
        {
          name: "Service",
          type: "reference",
          to: { type: "service" },
        },
        {
          name: "Capability",
          type: "reference",
          to: { type: "capability" },
        },
        {
          name: "Industry",
          type: "reference",
          to: { type: "industry" },
        },
        {
          name: "Deliverable",
          type: "reference",
          to: { type: "deliverable" },
        },
        {
          name: "Tag",
          type: "reference",
          to: { type: "tag" },
        },
      ],
    }),
  ],
});
