import axios, { AxiosRequestConfig } from "axios";
import { vimeoAccessToken } from "../env";
import {
  VimeoPrivateVideoApiAxiosResponse,
  VimeoSpecificVideoAxiosResponse,
  VimeoVideoApiResponse,
} from "@/sanity/interfaces/vimeo-video.interface";
import { VIMEO_CONSTANT } from "@/sanity/constants";

export class VimeoApi {
  private accessToken: string;
  private baseURL: string;
  private axiosConfig: AxiosRequestConfig;

  constructor() {
    this.accessToken = vimeoAccessToken;
    this.baseURL = VIMEO_CONSTANT.API_BASE_URL;
    this.axiosConfig = {
      headers: {
        Authorization: `Bearer ${this.accessToken}`,
      },
    };
  }

  async fetchVimeoVideos(
    searchQuery: string,
  ): Promise<VimeoVideoApiResponse[]> {
    const url = `${this.baseURL}/me/videos`;
    const config: AxiosRequestConfig = {
      ...this.axiosConfig,
      params: { query: searchQuery },
    };
    try {
      const response: VimeoPrivateVideoApiAxiosResponse = await axios.get(
        url,
        config,
      );
      return response.data.data;
    } catch (error) {
      // eslint-disable-next-line no-console
      console.error("Error fetching Vimeo videos:", error);
      throw new Error("Failed to fetch Vimeo videos. Please try again later.");
    }
  }

  // Fetch specific Vimeo video details
  async fetchVimeoVideoDetails(
    videoUri: string,
  ): Promise<VimeoVideoApiResponse> {
    const videoId = videoUri.split("/").pop();
    const url = `${this.baseURL}/videos/${videoId}`;
    try {
      const response: VimeoSpecificVideoAxiosResponse = await axios.get(
        url,
        this.axiosConfig,
      );
      return response.data;
    } catch (error) {
      // eslint-disable-next-line no-console
      console.error("Error fetching video details:", error);
      throw new Error(
        "Failed to fetch Vimeo video details. Please try again later.",
      );
    }
  }
}
