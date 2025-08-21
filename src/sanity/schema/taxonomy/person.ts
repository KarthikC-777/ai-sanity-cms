import { TagIcon } from "@sanity/icons";
import { defineField, defineType } from "sanity";

export default defineType({
  name: "person",
  type: "document",
  title: "Person",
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
      name: "description",
      title: "Description",
      type: "string",
      hidden: false,
      validation: (rule) => rule.required().max(500),
    }),
    defineField({
      name: "photo",
      title: "Photo",
      type: "reference",
      to: { type: "container" },
      options: {
        filter: "defined(photo)",
      },
    }),
    defineField({
      name: "company",
      title: "Company",
      type: "reference",
      to: { type: "company" },
      validation: () => [],
      options: {
        disableNew: true,
      },
    }),
  ],
});
