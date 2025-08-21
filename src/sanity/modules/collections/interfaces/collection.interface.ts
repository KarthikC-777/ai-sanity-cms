export interface AssetInterface {
  metadata: { [key: string]: string };
  assetId: string;
  _id: string;
  _createdAt: string;
  size: number;
  mimeType: string;
  extension: string;
  _originalId: string;
  sha1hash: string;
  originalFilename: string;
  uploadId: string;
  _type: string;
  url: string;
  _rev: string;
  path: string;
  _updatedAt: string;
}

export interface ImageInterface {
  alt: string;
  name: string;
  caption: string;
  image:
    | {
        _type: string;
        asset: AssetInterface;
      }
    | undefined;
  asset?: AssetInterface;
  _type: string;
}

export interface MediumInterface {
  _rev: string;
  _originalId: string;
  description: string;
  _createdAt: string;
  _updatedAt: string;
  _type: string;
  name: string;
  _id: string;
  title: string;
}

export interface PersonInterface {
  _rev: string;
  _id: string;
  _originalId: string;
  company: {
    _updatedAt: string;
    _createdAt: string;
    _type: string;
    name: string;
    description: string;
    _originalId: string;
    _rev: string;
    slug: {
      current: string;
      _type: string;
    };
    _id: string;
  };
  slug: {
    _type: string;
    current: string;
  };
  _type: string;
  name: string;
  _updatedAt: string;
  image: ImageInterface;
  _createdAt: string;
  description: string;
}

export interface ContentInterface {
  description: string;
  tags: { [key: string]: string } | null;
  headline: {
    kicker: string;
    _type: string;
    header: string;
    subHeader: string;
  };
  list: {
    _type: string;
    header: string;
    list: [
      {
        _type: string;
        style: string;
        _key: string;
        markDefs: [{ [key: string]: unknown }];
        children: [{ [key: string]: unknown }];
      },
    ];
  };
  converter: {
    subheader: string;
    _id: string;
    _type: string;
    form: {
      _type: string;
      description: string;
      _updatedAt: string;
      _rev: string;
      action: string;
      _originalId: string;
      _createdAt: string;
      _id: string;
      fields: [
        {
          _rev: string;
          type: string;
          _type: string;
          _id: string;
          label: string;
          placeholder: string;
          _originalId: string;
          _createdAt: string;
          _updatedAt: string;
          value: string;
        },
      ];
      name: string;
    };
    social: [
      {
        image?: ImageInterface | undefined;
        _type: string;
        _originalId: string;
        _createdAt: string;
        _rev: string;
        name: string;
        _id: string;
        url: string;
        _updatedAt: string;
        description: string;
      },
    ];
    legal: string;
    description: string;
    cta: {
      description: string;
      _originalId: string;
      name: string;
      _rev: string;
      _type: string;
      _id: string;
      url: string;
      _createdAt: string;
      _updatedAt: string;
      image: ImageInterface;
    };
  };
  _type: string;
  quote: {
    person: PersonInterface;
    _type: string;
    source: string;
    text: string;
    credit: string;
    url: {
      description: string;
      url: string;
      _id: string;
      _createdAt: string;
      name: string;
      _type: string;
      image: ImageInterface;
      _rev: string;
      _updatedAt: string;
      _originalId: string;
    };
    image: ImageInterface;
    secondaryImage: ImageInterface;
  };
  medium: MediumInterface;
  _id: string;
  companies: { [key: string]: unknown };
  photo: ImageInterface;
  name: string;
  awards: { [key: string]: unknown };
  capabilities: { [key: string]: unknown };
  block: {
    _type: string;
    header: string;
    block: [{ [key: string]: unknown }];
  };
  metric: {
    _type: string;
    link: {
      _type: string;
      description: string;
      url: string;
      _originalId: string;
      _rev: string;
      _updatedAt: string;
      name: string;
      _id: string;
      image: ImageInterface;
      _createdAt: string;
    };
    name: string;
    label: string;
    suffix: string;
    value: string;
    prefix: string;
  };
}
export interface CollectionInterface {
  title: string;
  seo: { [key: string]: string };
  approved: boolean;
  client: { [key: string]: unknown } | null;
  services: { [key: string]: unknown } | null;
  awards: { [key: string]: unknown } | null;
  contentDetails: ContentInterface[];
  path: { [key: string]: string } | null;
  _id: string;
  description: string;
  _type: string;
  notes: [{ [key: string]: string } | null];
  review: boolean;
}
