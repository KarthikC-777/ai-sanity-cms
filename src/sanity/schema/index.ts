import flow from "@/sanity/schema/presentation/flow";
import flowScreen from "@/sanity/schema/presentation/flow-screen";
import screen from "@/sanity/schema/presentation/screen";
import screenContent from "@/sanity/schema/presentation/screen-content";
import screenType from "@/sanity/schema/presentation/screen-type";
import template from "@/sanity/schema/presentation/template";
import interest from "./audience/interest";
import collection from "./collections/collection";
import container from "./container/container";
import form from "./data/form";
import formField from "./data/form-field";
import contentBlock from "./media/content-block";
import converter from "./media/converter";
import feed from "./media/feed";
import fileAsset from "./media/file-asset";
import headline from "./media/headline";
import item from "./media/item";
import link from "./media/link";
import list from "./media/list";
import metric from "./media/metric";
import photo from "./media/photo";
import quote from "./media/quote";
import { table } from "./media/table";
import video from "./media/video";
import vimeoVideo from "./media/vimeo-video";
import theme from "./presentation/theme";
import variant from "./presentation/variant";
import openGraph from "./seo/open-graph";
import seo from "./seo/seo";
import settings from "./settings";
import award from "./taxonomy/award";
import capability from "./taxonomy/capability";
import company from "./taxonomy/company";
import deliverable from "./taxonomy/deliverable";
import { element } from "./taxonomy/element";
import event from "./taxonomy/event";
import industry from "./taxonomy/industry";
import job from "./taxonomy/job";
import location from "./taxonomy/location";
import medium from "./taxonomy/medium";
import path from "./taxonomy/path";
import person from "./taxonomy/person";
import prompt from "./taxonomy/prompt";
import service from "./taxonomy/service";
import tag from "./taxonomy/tag";

export const schemaTypes = [
  award,
  capability,
  collection,
  company,
  container,
  contentBlock,
  converter,
  deliverable,
  element,
  event,
  feed,
  flow,
  flowScreen,
  form,
  formField,
  headline,
  industry,
  interest,
  item,
  job,
  link,
  list,
  location,
  medium,
  metric,
  openGraph,
  path,
  person,
  photo,
  prompt,
  quote,
  screen,
  screenContent,
  screenType,
  seo,
  service,
  settings,
  tag,
  template,
  theme,
  variant,
  video,
  vimeoVideo,
  fileAsset,
  table,
];
