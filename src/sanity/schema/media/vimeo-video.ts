import { TagIcon } from "@sanity/icons";
import { defineField, defineType } from "sanity";

export default defineType({
  name: "vimeoVideo",
  title: "Vimeo Video",
  type: "object",
  icon: TagIcon,
  fields: [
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
      name: "thumbnail",
      description: "Thumbnail",
      type: "string",
    }),
    defineField({
      name: "vimeoId",
      description: "Vimeo ID",
      type: "string",
    }),
    defineField({
      name: "uri",
      description: "URI",
      type: "string",
    }),
    defineField({
      name: "duration",
      description: "Duration",
      type: "number",
    }),
    {
      title: "Resolutions",
      name: "resolutions",
      type: "array",
      of: [
        {
          type: "object",
          fields: [
            { name: "width", type: "number", title: "Width" },
            { name: "height", type: "number", title: "Height" },
            { name: "link", type: "string", title: "Link" },
          ],
        },
      ],
    },
  ],
  preview: {
    select: {
      title: "name",
      thumbnail: "thumbnail",
    },
    prepare(selection) {
      const { title, thumbnail } = selection;
      return {
        title: title,
        imageUrl: thumbnail,
      };
    },
  },
});
