import { htmlToBlocks } from "@sanity/block-tools";
import { Schema } from "@sanity/schema";
import { JSDOM } from "jsdom";
import collection from "../schema/collections/collection";
import fileAsset from "../schema/media/file-asset";
import metric from "../schema/media/metric";
import video from "../schema/media/video";

export function parseHtmlToBlocks(html: string) {
  const blockSchema = getSchemaType("block");
  return htmlToBlocks(html, blockSchema, {
    parseHtml: (html) => new JSDOM(html).window.document,
  });
}

function getSchemaType(type: string) {
  /* ------This very Imp when you added new schema type------*/
  const types = [collection, video, metric, fileAsset];
  const schema = Schema.compile({
    name: type === "collection",
    types,
  });
  return schema
    .get("collection")
    .fields.find((field: { name: string }) => field.name === "notes").type;
}
