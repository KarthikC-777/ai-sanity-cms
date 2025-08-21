import { getContainerUrl, getFullPath } from "@/sanity/struct/document-urls";
import DocumentsPane from "sanity-plugin-documents-pane";
import { Iframe } from "sanity-plugin-iframe-pane";

import { StructureBuilder } from "sanity/structure";
import { Collection, Container } from "../../../sanity.types";
import ReviewAndPublishActionComponent from "../components/action-component";
import PromptAndVariantGenerator from "../components/generator-action-component";

export const getDefaultDocumentNode = (
  S: StructureBuilder,
  { schemaType }: { schemaType: string },
) => {
  if (schemaType === "container") {
    return S.document().views([
      S.view.form(),
      S.view
        .component(Iframe)
        .options({
          url: (doc: Container) => getContainerUrl(doc),
          reload: {
            button: true,
          },
        })
        .title("Preview"),
      S.view.component(PromptAndVariantGenerator).title("Generator"),
      S.view
        .component(DocumentsPane)
        .options({
          query: "*[references($id)]",
          params: { id: "_id" },
          options: { perspective: "raw" },
        })
        .title("References"),
    ]);
  }
  if (schemaType === "collection") {
    return S.document().views([
      S.view.form(),
      S.view.component(ReviewAndPublishActionComponent).title("Intelligence"),
      S.view
        .component(Iframe)
        .options({
          url: (doc: Collection) => getFullPath(doc),
          reload: {
            button: true,
          },
        })
        .title("Preview"),
    ]);
  }
  return S.document().views([
    S.view.form(),
    S.view
      .component(DocumentsPane)
      .options({
        query: "*[references($id)]",
        params: { id: "_id" },
        options: { perspective: "raw" },
      })
      .title("References"),
  ]);
};
