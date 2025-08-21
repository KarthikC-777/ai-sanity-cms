import { defineType, defineField } from "sanity";

export default defineType({
  name: "list",
  type: "object",
  title: "List",
  fields: [
    defineField({
      name: "header",
      title: "Header",
      type: "string",
      validation: (rule) => rule.max(150),
    }),
    defineField({
      name: "list",
      type: "array",
      title: "List",
      of: [
        {
          type: "block",
          marks: { decorators: [] },
          styles: [],
          lists: [
            { title: "Bullet", value: "bullet" },
            { title: "Numbered", value: "number" },
          ],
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
              name: "list",
              type: "array",
              title: "List",
              of: [
                {
                  type: "block",
                  marks: { decorators: [] },
                  styles: [],
                  lists: [
                    { title: "Bullet", value: "bullet" },
                    { title: "Numbered", value: "number" },
                  ],
                },
              ],
            },
          ],
        },
      ],
    }),
  ],
});
