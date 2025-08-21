import { useState, useEffect } from "react";
import { set, unset } from "sanity";
import {
  VimeoVideo,
  VimeoVideoApiResponse,
} from "@/sanity/interfaces/vimeo-video.interface";
import { VimeoApi } from "@/sanity/util/vimeo-api";

export const useVimeoData = (
  initialValue: VimeoVideo | undefined,
  onChange: (value: unknown) => void,
) => {
  const [query, setQuery] = useState("");
  const [videos, setVideos] = useState<VimeoVideoApiResponse[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [selectedVideo, setSelectedVideo] = useState<VimeoVideo | undefined>(
    initialValue || undefined,
  );
  const vimeoApi = new VimeoApi();

  useEffect(() => {
    if (initialValue) {
      setSelectedVideo(initialValue);
    }
  }, [initialValue]);

  const handleSearch = async () => {
    setIsLoading(true);
    try {
      const videoResults = await vimeoApi.fetchVimeoVideos(query);
      setVideos(videoResults);
    } catch (error) {
      // eslint-disable-next-line no-console
      console.error("Error searching Vimeo videos:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSelect = async (video: VimeoVideoApiResponse) => {
    try {
      const videoDetails: VimeoVideoApiResponse =
        await vimeoApi.fetchVimeoVideoDetails(video.uri);
      if (videoDetails) {
        const resolutions = videoDetails.files?.map((file) => ({
          width: file.width,
          height: file.height,
          link: file.link,
          _key: `${file.width}x${file.height}`,
        }));

        const selectedVideo: VimeoVideo = {
          _type: "vimeoVideo",
          vimeoId: video.uri.split("/").pop() || "",
          uri: video.uri,
          name: video.name,
          description: video.description || "",
          thumbnail: video.pictures?.sizes?.[2]?.link || "",
          duration: video.duration || 0,
          resolutions,
        };

        setSelectedVideo(selectedVideo);
        onChange(set(selectedVideo));
      }
    } catch (error) {
      // eslint-disable-next-line no-console
      console.error("Error selecting video:", error);
    }
  };

  // Handle deselecting the video
  const handleDeselect = () => {
    setSelectedVideo(undefined);
    onChange(unset());
  };

  return {
    query,
    setQuery,
    videos,
    isLoading,
    selectedVideo,
    handleSearch,
    handleSelect,
    handleDeselect,
  };
};
