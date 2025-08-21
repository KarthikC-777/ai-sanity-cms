import { getFullPath } from "@/sanity/struct/document-urls";
import { ComponentType } from "react";
import { Iframe } from "sanity-plugin-iframe-pane";
import { StructureBuilder } from "sanity/structure";
import { Collection } from "../../../sanity.types";
import ReviewAndPublishActionComponent from "../components/action-component";

const Singleton = (
  S: StructureBuilder,
  title: string,
  schemaType: string,
  id: string,
  icon: ComponentType,
) => {
  return S.listItem()
    .title(title)
    .icon(icon)
    .child(
      S.document()
        .schemaType(schemaType)
        .documentId(id)
        .views([
          S.view.form(),
          S.view
            .component(ReviewAndPublishActionComponent)
            .title("Intelligence"),
          S.view
            .component(Iframe)
            .options({
              url: (doc: Collection) => getFullPath(doc),
              reload: {
                button: true,
              },
            })
            .title("Preview"),
        ]),
    );
};
export default Singleton;
