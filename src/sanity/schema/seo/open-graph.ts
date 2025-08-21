import { defineField, defineType } from "sanity";
import { Collection } from "../../../../sanity.types";

export default defineType({
  name: "openGraph",
  type: "object",
  title: "Open Graph",
  fields: [
    defineField({
      name: "title",
      title: "Title",
      type: "string",
      description:
        "This is the og:title as it will appear in the metadata of the published collection.",
      validation: (rule) => rule.max(150),
    }),
    defineField({
      name: "description",
      title: "Description",
      type: "string",
      description:
        "This is the og:description as it will appear in the metadata of the collection.",
      hidden: false,
      validation: (rule) => rule.required().max(500),
    }),
    {
      name: "photo",
      title: "Photo",
      type: "reference",
      description:
        "This is the og:image as it will appear in the metadata of the collection.",
      to: { type: "container" },
      options: {
        filter: ({ document }: { document: Collection }) => {
          return {
            filter: `defined(photo) && _id in [${document.content?.map((s) => `"${s._ref}"`)}]`,
          };
        },
      },
    },
  ],
});
