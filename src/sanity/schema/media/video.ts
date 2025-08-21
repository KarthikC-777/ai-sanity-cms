import VimeoBrowser from "@/sanity/components/vimeo-browser";
import { defineField, defineType } from "sanity";

export default defineType({
  name: "video",
  type: "object",
  title: "Video",
  fields: [
    defineField({
      name: "vimeo",
      title: "Vimeo",
      type: "vimeoVideo",
      description: "Select a Vimeo video",
      components: {
        input: VimeoBrowser,
      },
    }),
    defineField({
      name: "name",
      title: "Name",
      type: "string",
      validation: (rule) => rule.required().max(150),
    }),
    defineField({
      name: "description",
      title: "Description",
      type: "string",
      hidden: false,
    }),
    defineField({
      name: "looping",
      title: "Looping",
      type: "boolean",
    }),
    defineField({
      name: "sizzle",
      title: "Sizzle",
      type: "boolean",
    }),
  ],
  preview: {
    select: {
      title: "vimeo.name",
    },
  },
});
