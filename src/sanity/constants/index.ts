export const VIMEO_CONSTANT = {
  API_BASE_URL: "https://api.vimeo.com",
};

export const SANITY_CONSTANTS_ID = {
  DEVELOP: {
    METRIC: "4106c8fb-d2b9-4665-ad76-5fabb664ea49",
    HEADLINE: "c3a19077-2f74-4777-9a6f-a7395063d7da",
    CONTENT_BLOCK: "27de4a02-defc-482f-b636-d7beca9cfc21",
    LIST: "faeee50d-46e9-4b42-9658-92fa779781d2",
    PHOTO: "2bc513e0-08e7-468d-82e3-b764fbfaf4c5",
    QUOTE: "458bd53e-ee8f-4dec-8e8e-43c718034bb7",
    VIDEO: "b5d51d17-125a-4f11-a149-e2565354eab2",
    CONVERTER: "1d742ebf-3770-495b-b81c-bdf1ad2bd2c4",
    FEED: "f84fde12-71b6-42a4-8274-838a2eff2a26",
  },
  STAGING: {
    METRIC: "4106c8fb-d2b9-4665-ad76-5fabb664ea49",
    HEADLINE: "c3a19077-2f74-4777-9a6f-a7395063d7da",
    CONTENT_BLOCK: "27de4a02-defc-482f-b636-d7beca9cfc21",
    LIST: "faeee50d-46e9-4b42-9658-92fa779781d2",
    PHOTO: "2bc513e0-08e7-468d-82e3-b764fbfaf4c5",
    QUOTE: "458bd53e-ee8f-4dec-8e8e-43c718034bb7",
    VIDEO: "b5d51d17-125a-4f11-a149-e2565354eab2",
    CONVERTER: "1d742ebf-3770-495b-b81c-bdf1ad2bd2c4",
    FEED: "f84fde12-71b6-42a4-8274-838a2eff2a26",
  },
  MAIN: {
    METRIC: "4106c8fb-d2b9-4665-ad76-5fabb664ea49",
    HEADLINE: "c3a19077-2f74-4777-9a6f-a7395063d7da",
    CONTENT_BLOCK: "27de4a02-defc-482f-b636-d7beca9cfc21",
    LIST: "faeee50d-46e9-4b42-9658-92fa779781d2",
    PHOTO: "2bc513e0-08e7-468d-82e3-b764fbfaf4c5",
    QUOTE: "458bd53e-ee8f-4dec-8e8e-43c718034bb7",
    VIDEO: "b5d51d17-125a-4f11-a149-e2565354eab2",
    CONVERTER: "1d742ebf-3770-495b-b81c-bdf1ad2bd2c4",
    FEED: "f84fde12-71b6-42a4-8274-838a2eff2a26",
  },
} as const;

export const ASSET_FOLDER_NAME_CONSTANT = "temp-asset";

export const CRAFT_CMS_CONSTANTS = {
  IMAGE_BASE_URL: "https://candt-com-production-cms.imgix.net/images/",
  VIDEO_BASE_URL: "https://candt-com-production-cms.imgix.net/videos/",
  DOCUMENT_BASE_URL: "https://candt-com-production-cms.imgix.net/documents/",
} as const;

export const SANITY_PATH_ID_CONSTANTS = {
  WORK: "526ea324-5294-4a64-84f9-c6bbb533811a",
  NEWS: "07e4c50b-35ad-40c4-bb63-2e68c011fe84",
  PRESS: "2b1ad210-791b-4415-8bbd-b35cbdfa8c7e",
  EVENTS: "1e29c90c-51be-48ea-8b33-c8bb34af9255",
  MARKETING: "d018eb41-c2c4-4edc-9073-026150bd28e4",
  RFP: "30037dcd-39ab-4312-ac4f-377291e11239",
  MEDIA: "2e8d44ae-9c1b-4470-a240-d50003eaa40c",
} as const;

export const MAX_COUNT_FOR_TITLE_SUGGESTION = 25;

export const STATUS_CODE_CONSTANTS = {
  SUCCESS: 200,
  CREATED: 201,
  ACCEPTED: 202,
  NO_CONTENT: 204,
  BAD_REQUEST: 400,
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  METHOD_NOT_ALLOWED: 405,
  CONFLICT: 409,
  INTERNAL_SERVER_ERROR: 500,
  BAD_GATEWAY: 502,
  SERVICE_UNAVAILABLE: 503,
  GATEWAY_TIMEOUT: 504,
};

export const DIALOG_DISPLAY_DELAY_CONST = 10_000;

export const SANITY_TAXONOMY_CONSTANTS = {
  PATH: "path",
  Medium: "medium",
  Industry: "industry",
  Company: "company",
  Location: "location",
  Jobs: "job",
  Service: "service",
  Capability: "capability",
  Deliverable: "deliverable",
  Award: "award",
  Tag: "tag",
  Feed: "feed",
  Theme: "theme",
} as const;

export const SANITY_INTENT_REFERENCE_ID_CONSTANT = {
  "New Business": "d230a265-254b-44cf-b304-112aa2cc4835",
  Recruit: "99f2f479-0759-4eba-9565-ec50d8eff8f3",
  Employee: "99f2f479-0759-4eba-9565-ec50d8eff8f3",
};

export const SANITY_TONE_REFERENCE_ID_CONSTANT = {
  Business: "2a826b86-adce-45b7-9d9f-4fc07e3778b7",
  Technology: "dc14c662-d1af-42ff-a1b3-5abd38c64067",
  Creative: "85369cff-1e98-4348-9b94-0d8e5ce30786",
};
