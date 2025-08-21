import { client } from "./client";
import imageUrlBuilder from "@sanity/image-url";
import { SanityDocument } from "next-sanity";

const builder = imageUrlBuilder(client);

export function urlFor(source: SanityDocument) {
  return builder.image(source);
}
