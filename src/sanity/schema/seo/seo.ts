import { defineField, defineType } from "sanity";

export default defineType({
  name: "seo",
  type: "document",
  title: "SEO",
  fields: [
    defineField({
      name: "noIndex",
      title: "No Index",
      type: "boolean",
      description:
        "Select true if the collection can be crawled but not indexed by search engines.",
    }),
    defineField({
      name: "noFollow",
      title: "No Follow",
      type: "boolean",
      description:
        "Select true if the collection cannot be crawled or indexed by search engines.",
    }),
    defineField({
      name: "metaTitle",
      title: "Meta Title",
      type: "string",
      description:
        "This is the title as it will appear in the meta tags for the published collection.",
      validation: (rule) => rule.max(200),
    }),

    defineField({
      name: "metaDescription",
      title: "Meta Description",
      type: "string",
      description:
        "This is the description as it will appear in the meta tags for the published collection.",
    }),

    defineField({
      name: "seoKeywords",
      title: "SEO Keywords",
      type: "array",
      description:
        "These keywords will appear in the meta tags for the published collection.",
      of: [
        {
          type: "string",
        },
      ],
    }),
    defineField({
      name: "openGraph",
      title: "Open Graph",
      type: "openGraph",
      description:
        "This is the Open Graph data used for the 'og:' meta tags published with the collection.",
    }),
  ],
});
