export interface SEOData {
  metaTitle: string;
  metaDescription: string;
  openGraph: {
    title: string;
    description: string;
    photo?: {
      _type: "reference";
      _ref: string;
      containerId?: string;
      containerName?: string;
    };
  };
  seoKeywords: [string];
}

export interface PathingItem {
  _key: string;
  header: string;
  subHeader: string;
  photo?: {
    _type: "reference";
    _ref: string;
    containerId?: string;
    containerName?: string;
  };
}

export interface PathingData {
  pathingItems: PathingItem[];
}

export interface ImageAsset {
  _id: string;
  url: string;
  originalFilename: string;
  containerId: string;
  containerName: string;
}

interface Image {
  asset: ImageAsset;
}

interface Photo {
  image: Image;
}

export interface PhotoDocument {
  name: string;
  _id: string;
  photo: Photo;
}

export interface PathingItem {
  _key: string;
  header: string;
  subHeader: string;
}

export interface PathingItem {
  _key: string;
  header: string;
  subHeader: string;
}

export interface PathingData {
  pathingItems: PathingItem[];
}
