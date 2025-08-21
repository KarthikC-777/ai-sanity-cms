import { TagIcon } from "@sanity/icons";
import { defineField, defineType } from "sanity";

export default defineType({
  name: "prompt",
  type: "object",
  title: "Prompt",
  icon: TagIcon,
  fields: [
    {
      type: "reference",
      to: { type: "interest" },
      name: "intent",
      title: "Intent",
      options: {
        disableNew: true,
        filter: "type == 'intent'",
      },
    },
    {
      type: "reference",
      to: { type: "interest" },
      name: "tone",
      title: "Tone",
      options: {
        disableNew: true,
        filter: "type == 'tone'",
      },
    },
    defineField({
      name: "message",
      title: "Message",
      type: "string",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "short",
      title: "Short Message",
      type: "string",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "type",
      title: "Type",
      type: "string",
      options: {
        list: [
          { title: "Dialog", value: "dialog" },
          { title: "Pathing", value: "pathing" },
          { title: "Grouping", value: "grouping" },
          { title: "Generator", value: "generator" },
        ],
      },
    }),
    defineField({
      name: "link",
      title: "Link",
      type: "reference",
      to: { type: "link" },
      hidden: ({ parent }): boolean => {
        return parent.type !== "pathing";
      },
    }),
    defineField({
      name: "query",
      title: "Query",
      type: "string",
      hidden: ({ parent }): boolean => {
        return parent.type !== "grouping";
      },
    }),
    defineField({
      name: "prompt",
      title: "Prompt",
      type: "text",
      hidden: ({ parent }): boolean => {
        return parent.type !== "generator";
      },
    }),
    defineField({
      name: "companies",
      title: "Companies",
      description: "Company Filters",
      type: "array",
      of: [
        {
          type: "reference",
          to: { type: "company" },
        },
      ],
      hidden: ({ parent }): boolean => {
        return parent.type !== "grouping";
      },
    }),
    defineField({
      name: "industries",
      title: "Industries",
      description: "Industry Filters",
      type: "array",
      of: [
        {
          type: "reference",
          to: { type: "industry" },
        },
      ],
      hidden: ({ parent }): boolean => {
        return parent.type !== "grouping";
      },
    }),
    defineField({
      name: "services",
      title: "Services",
      description: "Service Filters",
      type: "array",
      of: [
        {
          type: "reference",
          to: { type: "service" },
        },
      ],
      hidden: ({ parent }): boolean => {
        return parent.type !== "grouping";
      },
    }),
    defineField({
      name: "capabilities",
      title: "Capabilities",
      description: "Capability Filters",
      type: "array",
      of: [
        {
          type: "reference",
          to: { type: "capability" },
        },
      ],
      hidden: ({ parent }): boolean => {
        return parent.type !== "grouping";
      },
    }),
    defineField({
      name: "deliverables",
      title: "Deliverables",
      description: "Deliverable Filters",
      type: "array",
      of: [
        {
          type: "reference",
          to: { type: "deliverable" },
        },
      ],
      hidden: ({ parent }): boolean => {
        return parent.type !== "grouping";
      },
    }),
  ],
});
