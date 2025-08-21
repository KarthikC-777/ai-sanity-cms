import { BlockElementIcon } from "@sanity/icons";
import { defineField, defineType } from "sanity";
import { ContainerFieldGroups } from "../../util/config";
import { Hidden } from "../../util/tools";

export default defineType({
  name: "container",
  type: "document",
  title: "Container",
  groups: ContainerFieldGroups,
  icon: BlockElementIcon,
  preview: {
    select: {
      title: "name",
      subtitle: "medium.title",
      media: "photo.image",
    },
  },
  fields: [
    defineField({
      name: "name",
      title: "Name",
      type: "string",
      description: "This is the identifying name of the content container.",
      group: "metadata",
      validation: (rule) => rule.required().max(150),
    }),
    defineField({
      name: "medium",
      title: "Media Type",
      type: "reference",
      description: "Select the content medium for this container.",
      to: { type: "medium" },
      group: "metadata",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "published",
      title: "Published",
      type: "datetime",
      group: "metadata",
      hidden: true,
    }),
    defineField({
      name: "external",
      title: "External",
      type: "boolean",
      group: "metadata",
      hidden: true,
    }),
    defineField({
      name: "headline",
      title: "Headline",
      type: "headline",
      description: "Headline content for the container.",
      group: "content",
      hidden: Hidden({ type: "media", list: ["headline"] }),
    }),
    defineField({
      name: "block",
      title: "Content Block",
      type: "contentBlock",
      description: "Rich text content block for the container.",
      group: "content",
      hidden: Hidden({ type: "media", list: ["contentBlock"] }),
    }),
    defineField({
      name: "quote",
      title: "Quote",
      type: "quote",
      description: "Quote content for the container.",
      group: "content",
      hidden: Hidden({ type: "media", list: ["quote"] }),
    }),
    defineField({
      name: "photo",
      title: "Photo",
      type: "photograph",
      description: "Image content for the container.",
      group: "content",
      hidden: Hidden({ type: "media", list: ["photograph"] }),
    }),
    defineField({
      name: "video",
      title: "Video",
      type: "video",
      description: "Video content for the container.",
      group: "content",
      hidden: Hidden({ type: "media", list: ["video"] }),
    }),
    defineField({
      name: "metric",
      title: "Metric",
      type: "metric",
      description: "Metric content for the container.",
      group: "content",
      hidden: Hidden({ type: "media", list: ["metric"] }),
    }),
    defineField({
      name: "list",
      title: "List",
      type: "list",
      description: "List content for the container.",
      group: "content",
      hidden: Hidden({ type: "media", list: ["list"] }),
    }),
    defineField({
      name: "item",
      title: "Item",
      type: "item",
      description: "Item content for the container.",
      group: "content",
      hidden: Hidden({ type: "media", list: ["item"] }),
    }),
    defineField({
      name: "converter",
      title: "Converter",
      type: "converter",
      description: "Converter content for the container.",
      group: "content",
      hidden: Hidden({ type: "media", list: ["converter"] }),
    }),
    defineField({
      name: "link",
      title: "Link",
      type: "link",
      description: "Link content for the container.",
      group: "content",
      hidden: Hidden({ type: "media", list: ["link"] }),
    }),
    defineField({
      name: "fileAsset",
      title: "File",
      type: "fileAsset",
      description: "File content for the container.",
      group: "content",
      hidden: Hidden({ type: "media", list: ["fileAsset"] }),
    }),
    defineField({
      name: "feed",
      title: "Feed",
      type: "feed",
      description: "Feed content for the container.",
      group: "content",
      hidden: Hidden({ type: "media", list: ["feed"] }),
    }),
    defineField({
      name: "companies",
      title: "Companies",
      type: "array",
      description: "Companies referenced by this container.",
      group: "taxonomy",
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
      description: "Industries referenced by this container.",
      group: "taxonomy",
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
      name: "services",
      title: "Services",
      type: "array",
      description: "Services referenced by this container.",
      group: "taxonomy",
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
      description: "Capabilities referenced by this container.",
      group: "taxonomy",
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
      description: "Deliverables referenced by this container.",
      group: "taxonomy",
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
      name: "awards",
      title: "Awards",
      type: "array",
      description: "Awards referenced by this container.",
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
      description: "Tags referenced by this container.",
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
      name: "prompts",
      title: "Prompts",
      type: "array",
      description:
        "Prompts which connect this container to the broader corpus.",
      group: "content",
      of: [
        {
          type: "prompt",
        },
      ],
    }),
    defineField({
      name: "selector",
      title: "Selector",
      type: "string",
      group: "metadata",
      hidden: true,
    }),
    defineField({
      name: "index",
      title: "Index",
      type: "number",
      group: "metadata",
      hidden: true,
    }),
    defineField({
      name: "promptsGenerating",
      title: "prompts Generating",
      type: "boolean",
      group: "status",
    }),
    defineField({
      name: "promptsGenerated",
      title: "Prompts Generated",
      type: "boolean",
      group: "status",
    }),
    defineField({
      name: "promptsJson",
      title: "PromptsJson",
      type: "text",
      group: "status",
      hidden: ({ parent }) => !parent?.promptsGenerated,
    }),
    defineField({
      name: "variantsGenerating",
      title: "Variants Generating",
      type: "boolean",
      group: "status",
    }),
    defineField({
      name: "variantsGenerated",
      title: "Variants Generated",
      type: "boolean",
      group: "status",
    }),
    defineField({
      name: "variantsJson",
      title: "VariantsJson",
      type: "text",
      group: "status",
      hidden: ({ parent }) => !parent?.variantsGenerated,
    }),
    defineField({
      name: "promptsFailure",
      title: "Prompts Failure",
      type: "boolean",
      group: "status",
      hidden: false,
    }),
    defineField({
      name: "variantsFailure",
      title: "Variants Failure",
      type: "boolean",
      group: "status",
      hidden: false,
    }),
  ],
});
