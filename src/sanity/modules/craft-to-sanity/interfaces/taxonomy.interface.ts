interface SocialMetaFields {
  metaTitle: string | null;
  metaDescription: string | null;
  metaImage: string[];
  metaKeywords: string | null;
}

interface SocialMetaSection {
  [key: string]: {
    type: string;
    enabled: boolean;
    collapsed: boolean;
    fields: SocialMetaFields;
  };
}

export interface ITaxonomy {
  groupId: string;
  newParentId: string | null;
  deletedWithGroup: boolean;
  id: number;
  tempId: string | null;
  draftId: string | null;
  revisionId: string | null;
  isProvisionalDraft: boolean;
  uid: string;
  siteSettingsId: number;
  fieldLayoutId: number;
  structureId: number;
  contentId: number;
  enabled: boolean;
  archived: boolean;
  siteId: number;
  title: string;
  slug: string;
  uri: string;
  dateCreated: string;
  dateUpdated: string;
  dateLastMerged: string | null;
  dateDeleted: string | null;
  root: number;
  lft: number;
  rgt: number;
  level: number;
  trashed: boolean;
  isNewForSite: boolean;
  canonicalId: number;
  ref: string | null;
  status: string;
  url: string;
  tagTitle: string;
  pageBackground: string[];
  socialMetaSection: SocialMetaSection;
}
