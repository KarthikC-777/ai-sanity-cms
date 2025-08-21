"use client";

import { useVimeoData } from "@sanity/hooks/use-vimeo-data";
import { VimeoVideo } from "@sanity/interfaces/vimeo-video.interface";
import {
  Button,
  Card,
  Grid,
  Spinner,
  Stack,
  Text,
  TextInput,
} from "@sanity/ui";
import Image from "next/image";

const VimeoBrowser = ({
  value,
  onChange,
}: {
  value: VimeoVideo | undefined;
  onChange: (value: unknown) => void;
}) => {
  const {
    query,
    setQuery,
    videos,
    isLoading,
    selectedVideo,
    handleSearch,
    handleSelect,
    handleDeselect,
  } = useVimeoData(value, onChange);

  const videoUrl = selectedVideo?.resolutions?.[0]?.link || "";

  return (
    <Stack space={3}>
      {/* Display the selected video */}
      {selectedVideo && (
        <Stack space={3}>
          <Text>Selected Video: {selectedVideo.name}</Text>
          <Card padding={3} radius={2} shadow={1}>
            {videoUrl && (
              <iframe
                title={selectedVideo.name}
                src={videoUrl}
                allow="autoplay; fullscreen"
                allowFullScreen
              ></iframe>
            )}
          </Card>
          <Text>
            Duration: {Math.floor((selectedVideo.duration || 0) / 60)}:
            {Math.floor((selectedVideo.duration || 0) % 60)
              .toString()
              .padStart(2, "0")}{" "}
            minutes
          </Text>
          <Button
            mode="ghost"
            onClick={handleDeselect}
            tone="critical"
            text="Close Video"
          />
        </Stack>
      )}

      {/* Search bar */}
      <TextInput
        value={query}
        onChange={(e) => setQuery((e.target as HTMLInputElement).value)}
        placeholder="Search Vimeo"
      />
      <Button onClick={handleSearch} text="Search" />

      {/* Loading indicator */}
      {isLoading && <Spinner />}

      {/* Video grid */}
      <Grid columns={[2, 3, 3]} gap={3}>
        {videos.map((video) => {
          const thumbnailLink = video.pictures?.sizes?.[2]?.link;

          return (
            <Card
              key={video.uri}
              padding={3}
              radius={2}
              shadow={1}
              onClick={() => handleSelect(video)}
            >
              <Stack space={2}>
                <Text
                  size={1}
                  style={{ wordWrap: "break-word", whiteSpace: "normal" }} // Ensures no merging
                >
                  {video.name}
                </Text>
                {thumbnailLink && (
                  <Image
                    src={thumbnailLink}
                    alt={video.name}
                    width={500}
                    height={280}
                    layout="responsive"
                  />
                )}
              </Stack>
            </Card>
          );
        })}
      </Grid>
    </Stack>
  );
};
export default VimeoBrowser;
