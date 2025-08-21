import { StructureBuilder } from "sanity/structure";
import { PersonIcon, AvatarIcon } from "@radix-ui/react-icons";

const AudienceStructure = (S: StructureBuilder) =>
  S.listItem()
    .title("Audience")
    .icon(PersonIcon)
    .child(
      S.list()
        .title("Audience")
        .items([
          S.listItem()
            .title("Interest")
            .icon(AvatarIcon)
            .child(
              S.documentTypeList("interest")
                .title("Interests")
                .canHandleIntent(
                  S.documentTypeList("interest").getCanHandleIntent(),
                ),
            ),
        ]),
    );

export default AudienceStructure;
