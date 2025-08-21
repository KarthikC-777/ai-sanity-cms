import { defineType } from "sanity";
import { SquareIcon } from "@sanity/icons";

export default defineType({
  name: "flow",
  type: "object",
  title: "Flow",
  icon: SquareIcon,
  /*
    preview: {
      select: {
        screen: "type.screen.name",
        screenType: "type.name",
      },
      prepare(selection) {
        const { screen, screenType } = selection;
        return {
          title: `${screen} - ${screenType}`,
        };
      },
    },
  */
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
