import { defineType } from "sanity";
import { SquareIcon } from "@sanity/icons";

export default defineType({
  name: "flow",
  type: "object",
  title: "Flow",
  icon: SquareIcon,
  fields: [
    {
      name: "screens",
      title: "Screens",
      type: "array",
      description: "Screens that will be used for this Flow",
      of: [
        {
          type: "screenContent",
        },
      ],
    },
  ],
});
