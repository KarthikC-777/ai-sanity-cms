import { defineField, defineType } from "sanity";
import { TagIcon } from "@sanity/icons";
import { OrientationTypes } from "@/sanity/types";
import { MediaRefs } from "@/sanity/util/tools";

export const element = defineType({
  name: "element",
  type: "object",
  title: "Element",
  icon: TagIcon,
  fieldsets: [{ name: "conditions", title: "Conditions" }],
  preview: {
    select: {
      selector: "selector",
      medium: "medium.title",
    },
    prepare(selection) {
      const { selector, medium } = selection;
      return {
        title: selector,
        subtitle: medium,
      };
    },
  },
  fields: [
    defineField({
      name: "medium",
      title: "Medium",
      type: "reference",
      description: "Select the medium for this element",
      to: { type: "medium" },
      options: {
        disableNew: true,
      },
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "selector",
      title: "Selector",
      type: "string",
      description: "An identifying string for this element on the Screen",
      validation: (rule) => rule.max(150),
    }),
    defineField({
      name: "required",
      title: "Required",
      type: "boolean",
      description: "If this is a required element",
    }),
    defineField({
      name: "name",
      title: "Name",
      type: "string",
      description: "String of a name match for the element.",
      fieldset: "conditions",
    }),
    defineField({
      name: "type",
      title: "Type",
      type: "string",
      description: "String of the type of element",
      fieldset: "conditions",
    }),
    defineField({
      name: "url",
      title: "URL",
      type: "string",
      description: "URL match for the element",
      fieldset: "conditions",
      hidden: ({ parent }): boolean => {
        return !MediaRefs(["link"]).includes(parent.medium?._ref);
      },
    }),
    defineField({
      name: "email",
      title: "Email",
      type: "boolean",
      description: "If for an email link",
      fieldset: "conditions",
      hidden: ({ parent }): boolean => {
        return !MediaRefs(["link"]).includes(parent.medium?._ref);
      },
    }),
    defineField({
      name: "min",
      title: "Min",
      type: "number",
      description: "Minimum number value for the element",
      fieldset: "conditions",
    }),
    defineField({
      name: "max",
      title: "Max",
      type: "number",
      description: "Maximum number value for the element",
      fieldset: "conditions",
    }),
    defineField({
      name: "header",
      title: "Header",
      type: "boolean",
      description: "If the element must have a Header",
      fieldset: "conditions",
      hidden: ({ parent }): boolean => {
        return !MediaRefs(["contentBlock", "list"]).includes(
          parent.medium?._ref,
        );
      },
    }),
    defineField({
      name: "group",
      title: "Group",
      type: "boolean",
      description: "If feed content should be Grouped as Collection",
      fieldset: "conditions",
      hidden: ({ parent }): boolean => {
        return !MediaRefs(["feed"]).includes(parent.medium?._ref);
      },
    }),
    defineField({
      name: "person",
      title: "Person",
      type: "boolean",
      description: "If a Person is required",
      fieldset: "conditions",
      hidden: ({ parent }): boolean => {
        return !MediaRefs(["quote"]).includes(parent.medium?._ref);
      },
    }),
    defineField({
      name: "looping",
      title: "Looping",
      type: "boolean",
      description: "If it requires a looping video",
      fieldset: "conditions",
      hidden: ({ parent }): boolean => {
        return !MediaRefs(["video"]).includes(parent.medium?._ref);
      },
    }),
    defineField({
      name: "orientation",
      title: "Orientation",
      type: "string",
      description: "If a particular orientation is required.",
      options: {
        list: OrientationTypes,
      },
      fieldset: "conditions",
      hidden: ({ parent }): boolean => {
        return !MediaRefs(["photograph"]).includes(parent.medium?._ref);
      },
    }),
  ],
});
