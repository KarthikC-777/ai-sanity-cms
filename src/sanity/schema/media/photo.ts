import { defineField, defineType } from "sanity";

export default defineType({
  name: "photograph",
  type: "object",
  title: "Photo",
  fields: [
    defineField({
      name: "name",
      title: "Name",
      type: "string",
      group: "",
      validation: (rule) => rule.required().max(200),
    }),
    defineField({
      name: "image",
      title: "Image",
      type: "image",
      options: {
        hotspot: true,
      },
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "alt",
      title: "Alt Text",
      type: "string",
      group: "",
      validation: (rule) => rule.required().max(200),
    }),
    defineField({
      name: "caption",
      title: "Caption",
      type: "string",
      group: "",
      validation: (rule) => rule.max(200),
    }),
    defineField({
      name: "credit",
      title: "Credit",
      type: "string",
      group: "",
      validation: (rule) => rule.max(200),
    }),
    defineField({
      name: "variants",
      title: "Variants",
      type: "array",
      hidden: false,
      of: [
        {
          type: "object",
          name: "contentVariant",
          preview: {
            select: {
              intent: "intent.name",
              tone: "tone.name",
            },
            prepare(selection) {
              const { intent, tone } = selection;
              return {
                title: `${intent} - ${tone}`,
              };
            },
          },
          fields: [
            {
              type: "reference",
              to: { type: "interest" },
              name: "intent",
              title: "Intent",
              options: {
                disableNew: true,
                filter: "type == 'intent'",
              },
            },
            {
              type: "reference",
              to: { type: "interest" },
              name: "tone",
              title: "Tone",
              options: {
                disableNew: true,
                filter: "type == 'tone'",
              },
            },
            {
              name: "alt",
              title: "Alt Text",
              type: "string",
              group: "",
              validation: (rule) => rule.required().max(200),
            },
            {
              name: "caption",
              title: "Caption",
              type: "string",
              group: "",
              validation: (rule) => rule.max(200),
            },
          ],
        },
      ],
    }),
  ],
});
