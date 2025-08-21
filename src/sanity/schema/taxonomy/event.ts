import { defineField, defineType } from "sanity";
import { TagIcon } from "@sanity/icons";

export default defineType({
  name: "event",
  type: "document",
  title: "Event",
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
      name: "start",
      title: "Start",
      type: "datetime",
    }),
    defineField({
      name: "end",
      title: "End",
      type: "datetime",
    }),
    defineField({
      name: "location",
      title: "Location",
      type: "location",
    }),
  ],
});
