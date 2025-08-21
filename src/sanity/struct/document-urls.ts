import { Collection, Container } from "../../../sanity.types";
import { publicUrl } from "@/sanity/env";

export async function getCollectionUrl(doc: Collection) {
  const { slug } = doc;
  return `${publicUrl}/preview/flow?slug=${slug?.current}`;
}

export async function getContainerUrl(doc: Container) {
  const { _id } = doc;
  const id = _id.toString().replace("drafts.", "");
  return `${publicUrl}/preview/tile?id=${id}`;
}

export async function getFullPath(doc: Collection) {
  const { slug } = doc;
  return `${publicUrl}/preview/flow?slug=${slug?.current}`;
}
