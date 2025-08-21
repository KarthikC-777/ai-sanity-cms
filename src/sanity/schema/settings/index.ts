import { DisableByRole } from "@/sanity/util/tools";
import { CogIcon } from "@sanity/icons";
import { CurrentUser, defineField, defineType } from "sanity";
import { CollectionFieldGroups } from "../../util/config";

export default defineType({
  name: "settings",
  type: "document",
  title: "Global Settings",
  groups: CollectionFieldGroups,
  icon: CogIcon,
  fields: [
    defineField({
      name: "name",
      title: "Name",
      type: "string",
      validation: (rule) => rule.required().max(150),
    }),
    defineField({
      name: "url",
      title: "URL",
      type: "string",
    }),
    defineField({
      name: "description",
      title: "Description",
      type: "string",
      hidden: false,
      validation: (rule) => rule.required().max(500),
    }),
    defineField({
      name: "googleTagID",
      title: "Google Tag ID",
      type: "string",
    }),
    defineField({
      name: "theme",
      title: "Theme",
      type: "reference",
      to: { type: "theme" },
      options: {
        disableNew: true,
      },
    }),
    defineField({
      name: "defaultSEO",
      title: "Default SEO Data",
      type: "reference",
      to: { type: "seo" },
      options: {
        disableNew: false,
      },
    }),
    defineField({
      name: "navigation",
      title: "Navigation",
      type: "array",
      of: [
        {
          type: "reference",
          to: { type: "collection" },
          options: {
            disableNew: ({
              currentUser,
            }: {
              currentUser: CurrentUser;
            }): boolean =>
              DisableByRole({ currentUser, roles: ["Administrator"] }),
          },
        },
      ],
    }),
    defineField({
      name: "rolePermissions",
      type: "array",
      title: "Role Permissions",
      of: [
        {
          type: "object",
          fields: [
            {
              name: "role",
              type: "string",
              title: "Role",
              options: {
                list: [
                  { title: "Administrator", value: "administrator" },
                  { title: "Editor", value: "editor" },
                  { title: "Developer", value: "developer" },
                  { title: "Contributor", value: "contributor" },
                  { title: "Viewer", value: "viewer" },
                ],
              },
              initialValue: "viewer",
            },
            {
              name: "disableNew",
              type: "array",
              title: "Collections Restricted from Create",
              of: [{ type: "string" }],
              description:
                'Collection types this role cannot create new items for. E.g. ["taxonomy", "capability"]',
            },
            {
              name: "readOnlyFields",
              type: "array",
              title: "Fields Restricted to Read-only",
              of: [{ type: "string" }],
              description:
                "Field names that will be read-only for this role in applicable collections",
            },
          ],
        },
      ],
    }),
    defineField({
      name: "prompts",
      title: "Prompts",
      type: "array",
      description:
        "General prompts that can be utilized throughout the experience.",
      group: "content",
      of: [
        {
          type: "prompt",
        },
      ],
    }),
  ],
});
