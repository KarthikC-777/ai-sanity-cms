import { apiVersion } from "@/sanity/env";
import { StructureBuilder } from "sanity/structure";
import { PathRefs } from "@/sanity/util/tools";
import { ComponentType } from "react";

const ListCollections = (
  S: StructureBuilder,
  title: string,
  schemaType: string,
  path: string,
  icon: ComponentType,
  landing: string | boolean,
) => {
  return S.listItem()
    .title(title)
    .icon(icon)
    .child(
      S.documentTypeList(schemaType)
        .title(title)
        .filter(
          landing
            ? "_type==$schemaType && (_id==$_id || path._ref == $ref)"
            : "path._ref == $ref",
        )
        .apiVersion(apiVersion)
        .params({ ref: PathRefs([path])[0], _id: landing, schemaType })
        .canHandleIntent(S.documentTypeList(schemaType).getCanHandleIntent()),
    );
};

export default ListCollections;
