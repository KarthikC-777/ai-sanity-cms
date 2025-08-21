import { BlendingModeIcon, TransformIcon } from "@radix-ui/react-icons";
import { TagIcon } from "@sanity/icons";
import { StructureBuilder } from "sanity/structure";

const PresentationStructure = (S: StructureBuilder) =>
  S.listItem()
    .title("Presentation")
    .icon(TransformIcon)
    .child(
      S.list()
        .title("Presentation Layer")
        .items([
          S.listItem()
            .title("Theme")
            .icon(BlendingModeIcon)
            .child(
              S.documentTypeList("theme")
                .title("Themes")
                .canHandleIntent(
                  S.documentTypeList("theme").getCanHandleIntent(),
                ),
            ),
          S.listItem()
            .title("Screen")
            .icon(TagIcon)
            .child(
              S.documentTypeList("screen")
                .title("Screens")
                .canHandleIntent(
                  S.documentTypeList("screen").getCanHandleIntent(),
                ),
            ),
          S.listItem()
            .title("Screen Type")
            .icon(TagIcon)
            .child(
              S.documentTypeList("screenType")
                .title("Screen Types")
                .canHandleIntent(
                  S.documentTypeList("screenType").getCanHandleIntent(),
                ),
            ),
          S.listItem()
            .title("Screen Variant")
            .icon(TagIcon)
            .child(
              S.documentTypeList("variant")
                .title("Variants")
                .canHandleIntent(
                  S.documentTypeList("variant").getCanHandleIntent(),
                ),
            ),
          S.listItem()
            .title("Flow Template")
            .icon(TagIcon)
            .child(
              S.documentTypeList("template")
                .title("Flow Templates")
                .canHandleIntent(
                  S.documentTypeList("template").getCanHandleIntent(),
                ),
            ),
        ]),
    );

export default PresentationStructure;
