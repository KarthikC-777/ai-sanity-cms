import { NextResponse } from "next/server";
import {
  ContentBlock,
  Converter,
  Headline,
  List,
  Metric,
  Photograph,
  Quote,
  Video,
} from "../../../../../sanity.types";
import { VimeoVideo } from "../../../interfaces/vimeo-video.interface";
import { handleError } from "../../../util/error-handler";
import ContentService from "../services/content.service";

export class ContentController {
  private contentService: ContentService;
  constructor() {
    this.contentService = new ContentService();
  }
  createContent = async (
    body: (
      | Metric
      | Headline
      | ContentBlock
      | List
      | (Photograph & { imageFileName: string })
      | (Quote & { imageFileName?: string; secondaryImageFileName?: string })
      | (Video & { vimeo?: VimeoVideo; vimeoLink?: string })
      | Converter
    ) & { containerName: string },
  ) => {
    try {
      const response = await this.contentService.createContent(
        body.containerName,
        body._type,
        body,
      );
      return NextResponse.json(
        {
          statusCode: 201,
          message: `Content created successfully with ${response}`,
        },
        { status: 201 },
      );
    } catch (error) {
      return handleError(error);
    }
  };

  deleteUnmappedContainer = async () => {
    try {
      const response = await this.contentService.deleteUnmappedContent();
      if (!response) {
        return NextResponse.json(
          {
            statusCode: 404,
            message: "No unmapped containers found.",
          },
          { status: 404 },
        );
      }
      return NextResponse.json(
        {
          statusCode: 200,
          message: "containers deleted successfully.",
        },
        { status: 200 },
      );
    } catch (error) {
      return handleError(error);
    }
  };
}
