import { defineField, defineType } from "sanity";

export default defineType({
  name: "headline",
  type: "object",
  title: "Headline",
  fields: [
    defineField({
      name: "kicker",
      title: "Kicker",
      type: "string",
      group: "",
      validation: (rule) => rule.max(150),
    }),

    defineField({
      name: "header",
      title: "Header",
      type: "string",
      group: "",
      validation: (rule) => rule.required().max(150),
    }),

    defineField({
      name: "subHeader",
      title: "Sub Header",
      type: "string",
      group: "",
      validation: (rule) => rule.max(150),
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
              name: "kicker",
              title: "Kicker",
              type: "string",
              group: "",
              validation: (rule) => rule.max(150),
            },
            {
              name: "header",
              title: "Header",
              type: "string",
              validation: (rule) => rule.max(150),
            },
            {
              name: "subHeader",
              title: "Sub Header",
              type: "string",
              group: "",
              validation: (rule) => rule.max(150),
            },
          ],
        },
      ],
    }),
  ],
});
