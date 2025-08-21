import { LucideTable } from "lucide-react";
import { defineField, defineType } from "sanity";
import { TableWidget } from "../../components/table-widget.component";

export const table = defineType({
  name: "customTable",
  title: "Table",
  type: "object",
  icon: LucideTable,
  fields: [
    defineField({
      name: "table",
      title: "Table",
      type: "table",
    }),
    defineField({
      name: "caption",
      type: "string",
      title: "Caption",
      description: "Provide an accessible description for this table",
    }),
  ],
  preview: {
    select: {
      table: "table",
      caption: "caption",
    },
  },
  components: {
    preview: TableWidget,
  },
});
