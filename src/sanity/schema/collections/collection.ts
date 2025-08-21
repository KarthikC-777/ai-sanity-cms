import { NotebookDefinition } from "@/sanity/types";
import { DashboardIcon } from "@sanity/icons";
import { defineField, defineType } from "sanity";
import { SANITY_FLOW_TEMPLATE_CONSTANTS } from "../../../../flow.constants";
import { SANITY_PATH_ID_CONSTANTS } from "../../../../path.constants";
import { SANITY_COLLECTION_STATUS } from "../../enums/sanity.enum";
import { CollectionFieldGroups } from "../../util/config";
import { Hidden } from "../../util/tools";

const HideOnLanding = () => Hidden({ type: "path", list: ["Landing Page"] });

export default defineType({
  name: "collection",
  type: "document",
  title: "Collection",
  groups: CollectionFieldGroups,
  icon: DashboardIcon,
  readOnly: ({ document }) => {
    return !!document?.readOnlyCollection;
  },
  preview: {
    select: {
      title: "title",
      subtitle: "path.name",
      media: "seo.openGraph.photo.photo.image",
    },
  },
  fields: [
    defineField({
      name: "title",
      title: "Title",
      type: "string",
      description:
        "This title of the collection is used for identification and recirculation.",
      group: "metadata",
      validation: (rule) => rule.required().max(150),
    }),
    defineField({
      name: "path",
      title: "Path",
      type: "reference",
      to: { type: "path" },
      group: "metadata",
      description: "This is the site path where this collection will appear.",
      options: {
        disableNew: true,
      },
      initialValue: () => {
        // eslint-disable-next-line unicorn/prefer-global-this
        if (typeof window !== "undefined") {
          // eslint-disable-next-line unicorn/prefer-global-this
          const pathName = window.location.pathname;

          if (pathName.includes("/work;caseStudies")) {
            return { _ref: SANITY_PATH_ID_CONSTANTS.WORK };
          } else if (pathName.includes("/work;rfp")) {
            return { _ref: SANITY_PATH_ID_CONSTANTS.RFP };
          } else if (pathName.includes("/news;stories")) {
            return { _ref: SANITY_PATH_ID_CONSTANTS.NEWS };
          } else if (pathName.includes("/marketing")) {
            return { _ref: SANITY_PATH_ID_CONSTANTS.MARKETING };
          } else if (pathName.includes("/news;events")) {
            return { _ref: SANITY_PATH_ID_CONSTANTS.EVENTS };
          } else if (pathName.includes("/news;press")) {
            return { _ref: SANITY_PATH_ID_CONSTANTS.PRESS };
          } else if (pathName.includes("/news;mediaMentions")) {
            return { _ref: SANITY_PATH_ID_CONSTANTS.MEDIA };
          }
        }
        return { _ref: SANITY_PATH_ID_CONSTANTS.WORK };
      },
    }),

    defineField({
      name: "slug",
      title: "Slug",
      type: "slug",
      description:
        "This is the slug for the url of this collection. 'Generate' uses the Title.",
      options: {
        source: "title",
      },
      group: "metadata",
      validation: (rule) => rule.required(),
      readOnly: ({ document }): boolean => {
        return !!(document && document.legacyUrl);
      },
    }),
    defineField({
      name: "client",
      title: "Client",
      type: "reference",
      description:
        "This is the primary client for the collection most often used for Case Studies.",
      to: { type: "company" },
      group: "metadata",
      hidden: HideOnLanding(),
      options: {
        disableNew: true,
      },
    }),
    defineField({
      name: "description",
      title: "Description",
      type: "string",
      description:
        "This is a general description for the collection used during recirculation.",
      group: "metadata",
      hidden: false,
    }),
    defineField({
      name: "published",
      title: "Published",
      type: "datetime",
      description:
        "This is the public facing publish date for this collection.",
      group: "metadata",
    }),
    defineField({
      name: "legacyUrl",
      title: "Legacy Url",
      description: "This is the legacy url path for migrated content.",
      type: "string",
      group: "metadata",
      readOnly: true,
    }),
    defineField({
      name: "status",
      title: "Status",
      type: "string",
      group: "status",
      hidden: true,
      readOnly: ({ currentUser }) => {
        return !currentUser?.roles.find(({ name }: { name: string }) =>
          ["administrator", "developer", "editor"].includes(name),
        );
      },
      options: {
        list: [
          { title: "Writing", value: SANITY_COLLECTION_STATUS.WRITING },
          { title: "Versioning", value: SANITY_COLLECTION_STATUS.VERSIONING },
          { title: "Live", value: SANITY_COLLECTION_STATUS.LIVE },
          { title: "Publishing", value: SANITY_COLLECTION_STATUS.PUBLISHING },
        ],
        layout: "dropdown",
      },
      initialValue: SANITY_COLLECTION_STATUS.WRITING,
    }),
    defineField({
      name: "content",
      title: "Content Atoms",
      description:
        "These are the atomic pieces of content that will be used in the published version of the collection. They are created from the content written in the Text Editor.",
      type: "array",
      group: "content",
      of: [
        {
          type: "reference",
          to: { type: "container" },
        },
      ],
    }),
    defineField({
      name: "notes",
      type: "array",
      title: "Text Editor",
      description:
        "This editor is for authoring content for a collection. Content written here is atomized into the Content Atoms used for publishing.",
      group: "content",
      of: NotebookDefinition,
    }),
    defineField({
      name: "prompts",
      title: "Prompts",
      type: "array",
      description:
        "These are the prompts that contextualize this collection with the broader Code and Theory corpus.",
      group: "content",
      of: [
        {
          type: "prompt",
        },
      ],
    }),
    defineField({
      name: "pathingItems",
      title: "Pathing Items",
      type: "array",
      of: [{ type: "item" }],
      group: "presentation",
      description:
        "These items are used for recirculation and distribution elements for the collection.",
    }),
    defineField({
      name: "news",
      title: "News",
      type: "array",
      group: "taxonomy",
      hidden: ({ document }) => {
        return (
          (document?.path as unknown as { _ref: string })?._ref !==
          SANITY_PATH_ID_CONSTANTS.RFP
        );
      },
      of: [
        {
          type: "reference",
          to: { type: "collection" },
          options: {
            disableNew: true,
            filter: `path._ref == "${SANITY_PATH_ID_CONSTANTS.NEWS}"`,
          },
        },
      ],
    }),
    defineField({
      name: "work",
      title: "Work",
      type: "array",
      group: "taxonomy",
      hidden: ({ document }) => {
        return (
          (document?.path as unknown as { _ref: string })?._ref !==
          SANITY_PATH_ID_CONSTANTS.RFP
        );
      },
      of: [
        {
          type: "reference",
          to: { type: "collection" },
          options: {
            disableNew: true,
            filter: ` path._ref  == "${SANITY_PATH_ID_CONSTANTS.WORK}"`,
          },
        },
      ],
    }),
    defineField({
      name: "services",
      title: "Services",
      type: "array",
      description:
        "These are the Code and Theory services referenced in this collection.",
      group: "taxonomy",
      hidden: HideOnLanding(),
      of: [
        {
          type: "reference",
          to: { type: "service" },
          options: {
            disableNew: true,
          },
        },
      ],
    }),
    defineField({
      name: "capabilities",
      title: "Capabilities",
      type: "array",
      description:
        "These are the Code and Theory capabilities referenced in this collection.",
      group: "taxonomy",
      hidden: HideOnLanding(),
      of: [
        {
          type: "reference",
          to: { type: "capability" },
          options: {
            disableNew: true,
          },
        },
      ],
    }),
    defineField({
      name: "deliverables",
      title: "Deliverables",
      type: "array",
      description:
        "These are the Code and Theory deliverables referenced in this collection.",
      group: "taxonomy",
      hidden: HideOnLanding(),
      of: [
        {
          type: "reference",
          to: { type: "deliverable" },
          options: {
            disableNew: true,
          },
        },
      ],
    }),
    defineField({
      name: "companies",
      title: "Companies",
      type: "array",
      description:
        "These are the Code and Theory companies referenced in this collection.",
      group: "taxonomy",
      hidden: HideOnLanding(),
      of: [
        {
          type: "reference",
          to: { type: "company" },
          options: {
            disableNew: true,
          },
        },
      ],
    }),
    defineField({
      name: "industries",
      title: "Industries",
      type: "array",
      description:
        "These are the Code and Theory industries referenced in this collection.",
      group: "taxonomy",
      hidden: HideOnLanding(),
      of: [
        {
          type: "reference",
          to: { type: "industry" },
          options: {
            disableNew: true,
          },
        },
      ],
    }),
    defineField({
      name: "awards",
      title: "Awards",
      type: "array",
      description: "These are the awards referenced by this collection.",
      group: "taxonomy",
      of: [
        {
          type: "reference",
          to: { type: "award" },
          options: {
            disableNew: true,
          },
        },
      ],
    }),
    defineField({
      name: "tags",
      title: "Tags",
      type: "array",
      description:
        "These are the general tags which can be applied to this collection.",
      group: "taxonomy",
      of: [
        {
          type: "reference",
          to: { type: "tag" },
          options: {
            disableNew: true,
          },
        },
      ],
    }),
    defineField({
      name: "seo",
      title: "SEO",
      type: "seo",
      description:
        "These are the fields used for the SEO metadata of the collection.",
      group: "seo",
    }),
    defineField({
      name: "template",
      title: "Flow Template",
      type: "reference",
      description:
        "This determines template used to present the content on the frontend.",
      to: { type: "template" },
      group: "presentation",
      options: {
        disableNew: true,
      },
      initialValue: () => {
        // eslint-disable-next-line unicorn/prefer-global-this
        if (typeof window !== "undefined") {
          // eslint-disable-next-line unicorn/prefer-global-this
          const pathName = window.location.pathname;

          if (pathName.includes("/work;caseStudies")) {
            return { _ref: SANITY_FLOW_TEMPLATE_CONSTANTS.WORK };
          } else if (pathName.includes("/work;rfp")) {
            return { _ref: SANITY_FLOW_TEMPLATE_CONSTANTS.RFP };
          } else if (pathName.includes("/news;stories")) {
            return { _ref: SANITY_FLOW_TEMPLATE_CONSTANTS.NEWS };
          } else if (pathName.includes("/marketing")) {
            return { _ref: SANITY_FLOW_TEMPLATE_CONSTANTS.MARKETING };
          } else if (pathName.includes("/news;events")) {
            return { _ref: SANITY_FLOW_TEMPLATE_CONSTANTS.NEWS };
          } else if (pathName.includes("/news;press")) {
            return { _ref: SANITY_FLOW_TEMPLATE_CONSTANTS.NEWS };
          } else if (pathName.includes("/news;mediaMentions")) {
            return { _ref: SANITY_FLOW_TEMPLATE_CONSTANTS.NEWS };
          }
        }
        return { _ref: SANITY_FLOW_TEMPLATE_CONSTANTS.WORK };
      },
    }),
    defineField({
      name: "flow",
      title: "Default Flow",
      type: "flow",
      description:
        "A default static flow which maps content to available screens from the Flow Template.",
      group: "presentation",
      options: {},
    }),
    defineField({
      name: "workflow",
      title: "Workflow",
      type: "boolean",
      group: "status",
      readOnly: ({ currentUser }) => {
        return !currentUser?.roles.find(({ name }: { name: string }) =>
          ["administrator", "developer", "editor", "contributor"].includes(
            name,
          ),
        );
      },
    }),
    defineField({
      name: "review",
      title: "Review",
      type: "boolean",
      group: "status",
      readOnly: ({ currentUser }) => {
        return !currentUser?.roles.find(({ name }: { name: string }) =>
          ["administrator", "developer", "editor", "contributor"].includes(
            name,
          ),
        );
      },
    }),
    defineField({
      name: "analyzing",
      title: "Analyzing",
      type: "boolean",
      group: "status",
    }),
    defineField({
      name: "analyzed",
      title: "Analyzed",
      type: "boolean",
      group: "status",
    }),
    defineField({
      name: "analysis",
      title: "Analysis",
      type: "text",
      group: "status",
      hidden: ({ parent }) => !parent?.analyzed,
    }),
    defineField({
      name: "embed",
      title: "Embed",
      type: "boolean",
      group: "status",
    }),
    defineField({
      name: "embeddings",
      title: "Embeddings",
      type: "boolean",
      group: "status",
    }),
    defineField({
      name: "approved",
      title: "Approved",
      type: "boolean",
      group: "status",
      readOnly: ({ currentUser }) => {
        return !currentUser?.roles.find(({ name }: { name: string }) =>
          ["administrator", "developer", "editor"].includes(name),
        );
      },
      initialValue: undefined,
      validation: (Rule) =>
        Rule.required().error("Collection must be approved"),
    }),
    defineField({
      name: "publish",
      title: "Published",
      type: "boolean",
      group: "status",
      readOnly: ({ currentUser }) => {
        return !currentUser?.roles.find(({ name }: { name: string }) =>
          ["administrator", "developer", "editor"].includes(name),
        );
      },
    }),
    defineField({
      name: "static",
      title: "Static",
      description:
        "Set to true if this collection should only use the Default Flow.",
      type: "boolean",
      group: "presentation",
    }),
    defineField({
      name: "protected",
      title: "Protected",
      type: "boolean",
      group: "metadata",
      hidden: ({ document }) => {
        return (
          (document?.path as unknown as { _ref: string })?._ref !==
          SANITY_PATH_ID_CONSTANTS.RFP
        );
      },
    }),
    defineField({
      name: "password",
      title: "Password",
      type: "string",
      group: "metadata",
      hidden: ({ parent }) => !parent?.protected,
    }),
    defineField({
      name: "readOnlyCollection",
      title: "ReadOnlyCollection",
      type: "boolean",
      group: "status",
      readOnly: true,
    }),
    defineField({
      name: "containerEmbedded",
      title: "ContainerEmbedded",
      type: "boolean",
      group: "status",
      hidden: true,
    }),
    defineField({
      name: "embedFailure",
      title: "Embed Failure",
      type: "boolean",
      group: "status",
      hidden: false,
    }),
    defineField({
      name: "analysisFailure",
      title: "Analysis Failure",
      type: "boolean",
      group: "status",
      hidden: false,
    }),
    defineField({
      name: "analysisJobsData",
      title: "Analysis Jobs Data",
      type: "array",
      group: "metadata",
      hidden: true,
      of: [
        {
          type: "object",
          fields: [
            defineField({
              name: "jobId",
              title: "Job ID",
              type: "string",
              validation: (Rule) => Rule.required(),
            }),
            defineField({
              name: "timestamp",
              title: "Timestamp",
              type: "number",
              validation: (Rule) => Rule.required(),
            }),
          ],
        },
      ],
    }),
    defineField({
      name: "embeddingJobsData",
      title: "Embedding Jobs Data",
      type: "array",
      group: "metadata",
      hidden: true,
      of: [
        {
          type: "object",
          fields: [
            defineField({
              name: "jobId",
              title: "Job ID",
              type: "string",
              validation: (Rule) => Rule.required(),
            }),
            defineField({
              name: "timestamp",
              title: "Timestamp",
              type: "number",
              validation: (Rule) => Rule.required(),
            }),
          ],
        },
      ],
    }),
    defineField({
      name: "oldNotes",
      title: "Old Notes",
      type: "array",
      group: "content",
      of: NotebookDefinition,
      hidden: ({ document }) => {
        return document?.oldNotes === undefined;
      },
    }),
  ],
});
