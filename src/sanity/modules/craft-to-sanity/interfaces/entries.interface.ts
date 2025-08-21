// Interface for list items
export interface ListItemField {
  type: string;
  fields: {
    text: string;
  };
}
export interface MetricItemField {
  type: string;
  fields: MetricsFields;
}

export interface MetricsFields {
  textBeforeDigits: string | null;
  digits: number | null;
  textAfterDigits: string | null;
  cardDescription: string;
}

// Interface for fields within each item
export interface ItemFields {
  asset: string[]; // Array of asset IDs as strings
  caption: string | null; // Caption can be null
}

export interface KeyItems {
  type: string;
  fields: ItemFields;
}
// Interface for each individual item in the `item` object
export interface Item {
  [key: string]: KeyItems;
}

// Interface for the fields in the AlternatingZoomModule
export interface AlternatingZoomModuleFields {
  item: Item;
}

// Main interface for AlternatingZoomModule
export interface AlternatingZoomModule {
  type: string;
  enabled: boolean;
  collapsed: boolean;
  fields: AlternatingZoomModuleFields;
}

// Interface for an article's fields
export interface ArticleField {
  listItem?: { [key: string]: ListItemField }; // Optional listItem, where each key maps to a ListItemField
  metricsCards?: { [key: string]: MetricItemField }; // Optional metricItem, where each key maps to a ListItemField
  listType?: string;
  text?: string;
  chapterMarkerTitle?: string;
  contentArea?: string;
  articleTitle?: string;
  eyebrow?: string;
  blurb?: string;
  pullQuoteSource?: string;
  description?: string;
  imageBackground?: string[];
  videoBackgroundDesktop?: string;
  videoBackgroundTablet?: string;
  videoBackgroundMobile?: string;
  stackedListFieldListItems?: { [key: string]: StackedListItem };
  stackedListFieldTitle?: string;
  featuresModule?: string[];
}

export interface StackedListItemFields {
  slfListItemTitle: string;
  slfListItemBody: string;
  slfListItemLabel?: string | null;
}

export interface StackedListItem {
  type: string;
  fields: StackedListItemFields;
}

export interface ArticleBodyItem {
  type: string;
  enabled: boolean;
  collapsed: boolean;
  fields: ArticleField;
}

export interface ArticleBodyItemForInlineImages {
  type: string;
  enabled: boolean;
  collapsed: boolean;
  fields: ItemFields;
}

export interface ArticleBodyItemForImageVideoEmbedded {
  type: string;
  enabled: boolean;
  collapsed: boolean;
  fields: MediaConfig;
}
interface MediaConfig {
  imageAsset: string[];
  videoType: "embedVideos";
  enableVideoAutoplay: boolean;
  videoAsset: string | null;
  videoNativeAsset: string[];
  videoTitle: string | null;
  enableParallax: boolean;
  caption: string | null;
}

interface ArticleBody {
  [key: string]: ArticleBodyItem;
}

interface IntroDetails {
  [key: string]: ArticleBodyItem;
}

interface HeaderEyebrow {
  [key: string]: ArticleBodyItem;
}

export interface AccountItem {
  title: string;
  id: number;
  slug: string;
}

interface SocialMetaSection {
  [key: string]: {
    type: "metaFields";
    enabled: boolean;
    collapsed: boolean;
    fields: {
      metaTitle: string | null;
      metaDescription: string;
      metaImage: string[];
      metaKeywords: string | null;
    };
  };
}

export interface IEntries {
  sectionId: string;
  typeId: string;
  authorId: string;
  postDate: string;
  expiryDate: string | null;
  newParentId: string | null;
  deletedWithEntryType: boolean;
  id: number;
  tempId: string | null;
  draftId: string | null;
  revisionId: string | null;
  isProvisionalDraft: boolean;
  dateCreated: string;
  dateUpdated: string;
  uid: string;
  title: string;
  slug: string;
  uri: string;
  articleBody: ArticleBody;
  leftRailIntroDetails: IntroDetails;
  accountParent: [string];
  articleHeaderRequiredEyebrow: HeaderEyebrow;
  articleHeaderNoEyebrow: HeaderEyebrow;
  articleHeaderTitleOnly: HeaderEyebrow;
  externalLink?: string;
  socialMetaSection?: SocialMetaSection;
  curatedPackage?: CuratedPackage;
  curatedPortfolioHeader: CuratedPortfolioHeader;
  outputCategory: string[];
  taxonomy: string[];
  curatedPortfolioAuthorization?: CuratedPortfolioAuthorization;
}

interface CuratedPortfolioAuthorization {
  [id: string]: {
    type: string;
    fields: {
      curatedPortfolioUsername: string;
      curatedPortfolioPassword: string;
    };
  };
}

interface LinkItemFields {
  linkLabel: string;
  linkUrl: string;
  linkSecondary: string | null;
}

interface ResourceItemFields {
  resourceTitle?: string;
  resourceName?: string;
  resourcesLinkType?: string;
  internalLink?: string[];
  externalLink?: string | null;
  assetLink?: string[];
}

interface AccoladesItemFields {
  recognitionTitle?: string;
  awardName?: string;
  accoladesLinkType?: string;
  awardInternalLink?: string[];
  awardExternalLink?: string | null;
}

interface RFPItem<T> {
  [key: string]: {
    type: string;
    fields: T;
  };
}

interface LeftRailIntroDetailsFields {
  blockTitle?: string;
  resourceItem?: RFPItem<ResourceItemFields>;
  accoladesItem?: RFPItem<AccoladesItemFields>;
  linkItem?: RFPItem<LinkItemFields>;
  contentArea?: string; // OpenWyswygFields
}

export interface RFPLeftRailIntroDetails {
  [key: string]: {
    type: string;
    enabled: boolean;
    collapsed: boolean;
    fields: LeftRailIntroDetailsFields;
  };
}

export interface CuratedPackage {
  [key: string]: CuratedPackageItem;
}

interface CuratedPackageItem {
  type: string;
  fields: {
    eyebrow: string;
    moduleTitle: string;
    cards: {
      [key: string]: CaseStudyEntry;
    };
  };
}

interface CaseStudyEntry {
  type: string;
  enabled: boolean;
  collapsed: boolean;
  fields: {
    cardEntry: string[];
    clientName: string | null;
    projectDescription: string | null;
    videoProjectName: string | null;
    imageAsset: string[];
    videoType: string;
    videoBackground: string | null;
    videoAssetBackground: string[]; // Adjust type if needed
    videoCtaCopy: string | null;
    videoDescription: string | null;
  };
}

interface CuratedPortfolioHeader {
  [key: string]: CuratedPortfolioHeaderItem;
}

interface CuratedPortfolioHeaderItem {
  type: string;
  fields: {
    partnershipLogo: string[];
    partnershipText: string | null;
    introductoryMessage: string | null;
    pageTitle: string;
    imageBackground: string[];
    videoType: string;
    videoBackgroundDesktop: string | null;
    videoAssetBackgroundDesktop: string[];
    videoBackgroundTablet: string | null;
    videoAssetBackgroundTablet: string[];
    videoBackgroundMobile: string | null;
    videoAssetBackgroundMobile: string[];
  };
}

export interface IUpdateFields {
  legacyUrl: boolean;
}
