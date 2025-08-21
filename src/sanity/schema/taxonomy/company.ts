import { TagIcon } from "@sanity/icons";
import { CurrentUser, defineField, defineType } from "sanity";

import { DisableByRole } from "@/sanity/util/tools";

export default defineType({
  name: "company",
  type: "document",
  title: "Company",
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
      name: "logo",
      title: "Logo",
      type: "reference",
      to: { type: "container" },
      options: {
        filter: "defined(photo)",
      },
    }),
    defineField({
      name: "parents",
      title: "Parents",
      type: "array",
      group: "",
      of: [
        {
          type: "reference",
          to: { type: "company" },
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
    defineField({
      name: "client",
      title: "Client",
      type: "boolean",
    }),
    defineField({
      name: "network",
      title: "Network",
      type: "boolean",
      description:
        "Identifies the company as a part of the Code and Theory network.",
    }),
    defineField({
      name: "partner",
      title: "Partner",
      type: "boolean",
    }),
    defineField({
      name: "partnerType",
      title: "Partner Type",
      type: "string",
    }),
    defineField({
      name: "partnerDescription",
      title: "Partner Description",
      type: "text",
    }),
    defineField({
      name: "partnerPriority",
      title: "Partner Priority",
      type: "boolean",
    }),
    defineField({
      name: "industries",
      title: "Industries",
      type: "array",
      group: "",
      of: [
        {
          type: "reference",
          to: { type: "industry" },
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
    defineField({
      name: "capabilities",
      title: "Capabilities",
      type: "array",
      group: "",
      of: [
        {
          type: "reference",
          to: { type: "capability" },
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
