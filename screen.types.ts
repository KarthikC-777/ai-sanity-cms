export type ScreenValue = "cover" | "grouping" | "storytelling" | "utility";

export type CoverScreenType = "l1" | "l2";

export type CoverScreenL1TypeVariant =
  | "animation"
  | "image"
  | "multi-image"
  | "video";
export type CoverScreenL2TypeVariant =
  | "full-bleed-image"
  | "full-bleed-video"
  | "image"
  | "video";

export type GroupingScreenType = "listing" | "pathing" | "tiling";

export type GroupingScreenListingTypeVariant =
  | "default"
  | "feed"
  | "job"
  | "partners"
  | "services";
export type GroupingScreenPathingTypeVariant =
  | "default"
  | "cover"
  | "featured"
  | "related";
export type GroupingScreenTilingTypeVariant = "default" | "metric";

export type StorytellingScreenType =
  | "intro"
  | "longform"
  | "media-text"
  | "quote";

export type StorytellingScreenIntroTypeVariant = "default" | "content-header";
export type StorytellingScreenLongformTypeVariant = "default" | "job" | "multi";
export type StorytellingScreenMediaTextTypeVariant =
  | "full-bleed-image"
  | "full-bleed-video"
  | "headline-image"
  | "headline-video"
  | "image"
  | "video";
export type StorytellingScreenQuoteTypeVariant = "default" | "person";

export type UtilityScreenType =
  | "contact"
  | "error"
  | "legal"
  | "locations"
  | "thank-you";

export type UtilityScreenContactTypeVariant = "default";
export type UtilityScreenErrorTypeVariant = "default";
export type UtilityScreenLegalTypeVariant = "default";
export type UtilityScreenLocationsTypeVariant = "default";
export type UtilityScreenThankYouTypeVariant = "default";

export type ScreenValueType =
  | CoverScreenType
  | GroupingScreenType
  | StorytellingScreenType
  | UtilityScreenType;

export type ScreenValueVariant =
  | CoverScreenL1TypeVariant
  | CoverScreenL2TypeVariant
  | GroupingScreenListingTypeVariant
  | GroupingScreenPathingTypeVariant
  | GroupingScreenTilingTypeVariant
  | StorytellingScreenIntroTypeVariant
  | StorytellingScreenLongformTypeVariant
  | StorytellingScreenMediaTextTypeVariant
  | StorytellingScreenQuoteTypeVariant
  | UtilityScreenContactTypeVariant
  | UtilityScreenErrorTypeVariant
  | UtilityScreenLegalTypeVariant
  | UtilityScreenLocationsTypeVariant
  | UtilityScreenThankYouTypeVariant;
