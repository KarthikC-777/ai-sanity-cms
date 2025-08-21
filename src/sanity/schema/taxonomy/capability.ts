import { CurrentUser, defineType } from "sanity";
import { TagIcon } from "@sanity/icons";
import { CollectionFieldGroups } from "../../util/config";
import { DisableByRole } from "@/sanity/util/tools";
import { defineField } from "sanity";

const disableNew = ({ currentUser }: { currentUser: CurrentUser }): boolean =>
  DisableByRole({ currentUser, roles: ["Administrator", "Developer"] });

export default defineType({
  name: "capability",
  type: "document",
  title: "Capability",
  groups: CollectionFieldGroups,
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
      name: "long",
      title: "Long Description",
      type: "text",
    }),
    defineField({
      name: "services",
      title: "Services",
      type: "array",
      of: [
        {
          type: "reference",
          to: { type: "service" },
          options: {
            disableNew,
          },
        },
      ],
    }),
    defineField({
      name: "capabilities",
      title: "Capabilities",
      type: "array",
      of: [
        {
          type: "reference",
          to: { type: "capability" },
          options: {
            disableNew,
          },
        },
      ],
    }),
  ],
});
