import { defineField, defineType } from "sanity";
import { WrenchIcon } from "@sanity/icons";

export default defineType({
  name: "job",
  type: "document",
  title: "Job",
  icon: WrenchIcon,
  description:
    "Greenhouse.io job listings. These are copied directly from Greenhouse.io and are read-only on Sanity CMS. You can hide a listing using the `deactivated` field.",
  fields: [
    defineField({
      name: "greenhouseTitle",
      title: "Greenhouse Job Title",
      type: "string",
      readOnly: true,
      description: "Greenhouse.io's `title` field",
      validation: (rule) => rule.required().min(1),
    }),
    defineField({
      name: "greenhouseLocationText",
      title: "Greenhouse Location Text",
      type: "string",
      readOnly: true,
      description:
        "Greenhouse.io's location text. Not a specific geographic location or Lat/Long. This field is optional.",
    }),
    defineField({
      name: "greenhouseDepartment",
      title: "Greenhouse Department",
      type: "string",
      readOnly: true,
      description:
        "Greenhouse.io's Department name. In case of multiple departments, this will use the first one. This field is optional.",
    }),
    defineField({
      name: "greenhouseDate",
      title: "Greenhouse Updated Date",
      type: "datetime",
      readOnly: true,
      description: "Greenhouse.io's `updated_at` field",
    }),
    defineField({
      name: "greenhouseId",
      title: "Greenhouse ID",
      type: "string",
      readOnly: true,
      description: "Greenhouse.io's `id` field",
      validation: (rule) => rule.required().min(1),
    }),
    {
      ...defineField({
        name: "slug",
        title: "Slug",
        type: "slug",
        options: {
          source: "greenhouseId",
        },
        validation: (rule) => rule.required(),
        readOnly: true,
      }),
    },
    defineField({
      name: "greenhouseRawJSON",
      title: "Greenhouse Raw JSON",
      type: "text",
      readOnly: true,
      description:
        "Original raw JSON from Greenhouse.io's API. This is sent to the client for further parsing.",
    }),
    defineField({
      name: "greenhouseBlock",
      type: "array",
      title: "Greenhouse Content as Portable Text",
      readOnly: true,
      description:
        "Block content parsed from the raw JSON. Used by the front end.",
      of: [
        {
          type: "block",
          styles: [
            { title: "Normal", value: "normal" },
            { title: "H1", value: "h1" },
            { title: "H2", value: "h2" },
            { title: "H3", value: "h3" },
            { title: "H4", value: "h4" },
            { title: "Quote", value: "blockquote" },
          ],
          lists: [
            { title: "Bullet", value: "bullet" },
            { title: "Number", value: "number" },
          ],
        },
      ],
    }),
    defineField({
      name: "deactivated",
      title: "Deactivated",
      type: "boolean",
      readOnly: false,
      description:
        "A client-side flag that allows Sanity CMS authors explicitly turn off a job listing, which are viewable by default. If this is checked, then the job listing should be considered hidden from view.",
    }),
  ],
});
