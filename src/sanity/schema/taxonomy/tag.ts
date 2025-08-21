import { CurrentUser, defineField, defineType } from "sanity";
import { TagIcon } from "@sanity/icons";
import { DisableByRole } from "@/sanity/util/tools";

export default defineType({
  name: "tag",
  type: "document",
  title: "Tag",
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
      name: "alias",
      title: "Aliases",
      type: "array",
      group: "",
      hidden: false,
      readOnly: false,
      validation: () => [],
      of: [
        {
          type: "string",
          options: {
            disableNew: ({
              currentUser,
            }: {
              currentUser: CurrentUser;
            }): boolean =>
              DisableByRole({
                currentUser,
                roles: ["Administrator", "Developer"],
              }),
          },
        },
      ],
    }),
  ],
});
