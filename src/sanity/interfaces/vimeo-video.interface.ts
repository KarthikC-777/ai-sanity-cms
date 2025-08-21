export interface VimeoVideo {
  _type: "vimeoVideo";
  vimeoId: string;
  uri: string;
  name: string;
  description: string;
  thumbnail: string;
  duration?: number;
  resolutions?: { width: number; height: number; link: string }[];
}

export interface VimeoVideoDetails {
  files?: {
    width: number;
    height: number;
    link: string;
  }[];
  name: string;
  description: string;
  pictures: {
    sizes: { link: string }[];
  };
  duration?: number;
  uri: string;
}
export interface VimeoPrivateVideoApiAxiosResponse {
  data: {
    data: VimeoVideoApiResponse[];
  };
}

export interface VimeoSpecificVideoAxiosResponse {
  data: VimeoVideoApiResponse;
}
export interface VimeoVideoApiResponse {
  uri: string;
  name: string;
  description: string;
  type: string;
  link: string;
  player_embed_url: string;
  duration: number;
  width: number;
  language: string;
  height: number;
  created_time: Date;
  modified_time: Date;
  release_time: Date;
  pictures: {
    uri: string;
    active: boolean;
    type: string;
    base_link: string;
    sizes: [
      {
        width: number;
        height: number;
        link: string;
        link_with_play_button: string;
      },
      {
        width: number;
        height: number;
        link: string;
        link_with_play_button: string;
      },
      {
        width: number;
        height: number;
        link: string;
        link_with_play_button: string;
      },
    ];
    resource_key: string;
    default_picture: boolean;
  };
  files: [
    {
      quality: string;
      rendition: string;
      type: string;
      width: number;
      height: number;
      link: string;
      created_time: Date;
      fps: number;
      size: number;
      md5: null;
      public_name: string;
      size_short: string;
    },
  ];
}
