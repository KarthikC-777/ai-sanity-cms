import { ImageIcon, MenuIcon, PlayIcon } from "@sanity/icons";
import { FileIcon } from "lucide-react";

export type AiMlClassificationResponseType = {
  company: {
    name: string;
    _id: string;
  }[];
  capability: {
    name: string;
    _id: string;
  }[];
  award: {
    name: string;
    _id: string;
  }[];
  tag: {
    name: string;
    _id: string;
  }[];
  [keys: string]:
    | {
        name: string;
        _id: string;
      }[]
    | string[];
};

export type StatusType = {
  published: string;
  approved: string;
  embeddingDone: string;
  embeddingInProgress: string;
  containersReviewed: string;
  collectionTagged: string;
  applyTaxonomies: string;
  analysisDone: string;
  analyzing: string;
  atomized: string;
  review: string;
  workflow: string;
  editedAfterPublish: boolean;
};

export const NotebookDefinition = [
  {
    type: "block",
    styles: [
      { title: "Normal", value: "normal" },
      { title: "H1", value: "h1" },
      { title: "H2", value: "h2" },
      { title: "H3", value: "h3" },
      { title: "H4", value: "h4" },
      { title: "Quote", value: "blockquote" },
    ],
    lists: [
      { title: "Bullet", value: "bullet" },
      { title: "Number", value: "number" },
    ],
  },
  {
    type: "image",
    icon: ImageIcon,
  },
  {
    type: "video",
    icon: PlayIcon,
  },
  {
    type: "metric",
    icon: MenuIcon,
  },
  {
    type: "fileAsset",
    icon: FileIcon,
  },
];

export const OrientationTypes = [
  { value: "portrait", title: "Portrait" },
  {
    value: "landscape",
    title: "Landscape",
  },
];
