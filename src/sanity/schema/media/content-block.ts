import { defineField, defineType } from "sanity";

export default defineType({
  name: "contentBlock",
  type: "object",
  title: "Content Block",
  fields: [
    defineField({
      name: "header",
      title: "Header",
      type: "string",
      validation: (rule) => rule.max(150),
    }),
    defineField({
      name: "block",
      type: "array",
      title: "Block",
      of: [
        {
          type: "block",
          lists: [],
          styles: [
            { title: "Normal", value: "normal" },
            { title: "H2", value: "h2" },
            { title: "H3", value: "h3" },
            { title: "H4", value: "h4" },
          ],
        },
        {
          type: "customTable",
        },
      ],
    }),
    defineField({
      name: "footNote",
      title: "Foot Note",
      type: "array",
      of: [
        {
          type: "string",
          options: {
            disableNew: false,
          },
        },
      ],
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
              name: "header",
              title: "Header",
              type: "string",
              validation: (rule) => rule.max(150),
            },
            {
              name: "block",
              type: "array",
              title: "Block",
              of: [
                {
                  type: "block",
                  lists: [],
                  styles: [
                    { title: "Normal", value: "normal" },
                    { title: "H1", value: "h1" },
                    { title: "H2", value: "h2" },
                    { title: "H3", value: "h3" },
                    { title: "H4", value: "h4" },
                    { title: "H5", value: "h5" },
                    { title: "H6", value: "h6" },
                  ],
                },
                {
                  type: "customTable",
                },
              ],
            },
            {
              name: "footNote",
              title: "Foot Note",
              type: "array",
              of: [
                {
                  type: "string",
                  options: {
                    disableNew: false,
                  },
                },
              ],
            },
          ],
        },
      ],
    }),
  ],
});
