import { VimeoVideo } from "@sanity/interfaces/vimeo-video.interface";
import { uuid } from "@sanity/uuid";
import axios from "axios";
import fs from "node:fs";
import path from "node:path";
import {
  Container,
  ContentBlock,
  Converter,
  Headline,
  List,
  Metric,
  Photograph,
  Quote,
  Video,
} from "../../../../../sanity.types";
import {
  ASSET_FOLDER_NAME_CONSTANT,
  CRAFT_CMS_CONSTANTS,
  SANITY_CONSTANTS_ID,
} from "../../../constants";
import { apiVersion, dataset, projectId, token } from "../../../env";
import { client } from "../../../lib/client";
import { FETCH_UNMAPPED_CONTAINER_QUERY } from "../../../lib/queries";
import { VimeoApi } from "../../../util/vimeo-api";

type ContentType =
  | "metric"
  | "headline"
  | "contentBlock"
  | "list"
  | "photograph"
  | "quote"
  | "video"
  | "converter";

export class ContentService {
  private sanityMediumId;
  private vimeoApiService: VimeoApi;
  constructor() {
    const upperCaseDataset = dataset.toUpperCase();

    switch (upperCaseDataset) {
      case "DEVELOP": {
        this.sanityMediumId = SANITY_CONSTANTS_ID.DEVELOP;
        break;
      }
      case "STAGING": {
        this.sanityMediumId = SANITY_CONSTANTS_ID.STAGING;
        break;
      }
      case "MAIN": {
        this.sanityMediumId = SANITY_CONSTANTS_ID.MAIN;
        break;
      }
      default: {
        throw new Error(
          "Invalid SANITY CONSTANTS ID is missing for this environment",
        );
      }
    }
    this.vimeoApiService = new VimeoApi();
  }

  async createContent(
    containerName: string,
    contentType: ContentType,
    data:
      | Metric
      | Headline
      | ContentBlock
      | List
      | (Photograph & { imageFileName: string })
      | (Quote & { imageFileName?: string; secondaryImageFileName?: string })
      | (Video & { vimeo?: VimeoVideo; videoUploadName?: string })
      | Converter,
  ): Promise<string> {
    try {
      const containerContent = await this.getFieldsByContentType(
        contentType,
        data,
      );

      const container = {
        _id: uuid(),
        name: containerName,
        _type: "container",
        _createdAt: new Date().toISOString(),
        _updatedAt: new Date().toISOString(),
        _rev: "",
        ...containerContent,
      };

      const response = await client.create({
        ...container,
      });

      return response._id;
    } catch (error) {
      // eslint-disable-next-line no-console
      console.error("Error creating content:", error);
      throw new Error("Failed to create content");
    }
  }

  async updateContent(contentId: "metric", data: Record<string, unknown>) {
    try {
      return await client.patch(contentId).set(data).commit();
    } catch {
      //   console.error("Error updating content:", error);
      throw new Error("Failed to update content");
    }
  }

  async deleteUnmappedContent(): Promise<boolean> {
    try {
      const unmappedContainers = await this.fetchUnmappedContainers();
      if (unmappedContainers.length === 0) {
        return false;
      }
      const batchSize = 10;
      for (let i = 0; i < unmappedContainers.length; i += batchSize) {
        const batch = unmappedContainers.slice(i, i + batchSize);
        const deletePromises = batch.map((container: Container) =>
          this.deleteContainer(container._id),
        );

        await Promise.all(deletePromises);
        // Add delay between batches
        await new Promise((resolve) => setTimeout(resolve, 1000));
      }

      return true;
    } catch (error) {
      // eslint-disable-next-line no-console
      console.error("Error deleting content:", error);
      throw new Error("Failed to delete content");
    }
  }

  /**
   * Fetch unmapped containers
   * Returns a list of containers not referenced by any collection.
   */
  private fetchUnmappedContainers = async () => {
    return client.fetch(FETCH_UNMAPPED_CONTAINER_QUERY);
  };

  /**
   * Delete a container by ID
   * @param {string} containerId - ID of the container to delete
   */
  private deleteContainer = async (containerId: string) => {
    // Deleting the published version
    await client.delete(containerId);

    // Deleting the draft version (if it exists)
    const draftId = `drafts.${containerId}`;
    await client.delete(draftId);
  };

  private async getFieldsByContentType(
    contentType: ContentType,
    data:
      | Metric
      | Headline
      | ContentBlock
      | List
      | (Photograph & { imageFileName: string })
      | (Quote & { imageFileName?: string; secondaryImageFileName?: string })
      | (Video & { vimeo?: VimeoVideo; videoUploadName?: string })
      | Converter,
  ): Promise<{
    medium?: { _ref: string; _type: "reference" } | undefined;
    metric?: Metric;
    headline?: Headline;
    block?: ContentBlock;
    list?: List;
    photo?: Photograph;
    quote?: Quote;
    video?: Video & {
      vimeo?: VimeoVideo;
      videoFile?: { asset: { _ref: string; _type: "reference" } };
    };
  }> {
    switch (contentType) {
      case "metric": {
        return this.getMetricFields(data as Metric);
      }
      case "headline": {
        return this.getHeadlineFields(data as Headline);
      }
      case "contentBlock": {
        return this.getContentBlockFields(data as ContentBlock);
      }
      case "list": {
        return this.getListFields(data as List);
      }
      case "photograph": {
        return this.getPhotographFields(
          data as Photograph & { imageFileName: string },
        );
      }
      case "quote": {
        {
          return this.getQuoteFields(
            data as Quote & {
              imageFileName?: string;
              secondaryImageFileName?: string;
            },
          );
        }
      }
      case "video": {
        {
          return this.getVideoFields(
            data as Video & { vimeo?: VimeoVideo; videoUploadName?: string },
          );
        }
      }
      case "converter": {
        return this.getConverterFields(data as Converter);
      }
      default: {
        return {};
      }
    }
  }

  private async getVideoFields(
    videoData: Video & { vimeo?: VimeoVideo; videoUploadName?: string },
  ): Promise<{
    medium: { _ref: string; _type: "reference" };
    video: Video & {
      vimeo?: VimeoVideo;
    };
  }> {
    return {
      medium: {
        _ref: this.sanityMediumId.VIDEO,
        _type: "reference",
      },
      video: {
        _type: videoData._type,
        name: videoData.name,
        vimeo: videoData.vimeo,
      },
    };
  }

  private getMetricFields(metricData: Metric): {
    medium: { _ref: string; _type: "reference" };
    metric: Metric;
  } {
    return {
      medium: {
        _ref: this.sanityMediumId.METRIC,
        _type: "reference",
      },
      metric: {
        _type: metricData._type,
        name: metricData.name,
        prefix: metricData.prefix,
        value: metricData.value,
        suffix: metricData.suffix,
        label: metricData.label,
        link: metricData.link
          ? {
              _ref: metricData.link._ref.toString(),
              _type: "reference",
            }
          : undefined,
      },
    };
  }

  private getHeadlineFields(headLineData: Headline): {
    medium: { _ref: string; _type: "reference" };
    headline: Headline;
  } {
    return {
      medium: {
        _ref: this.sanityMediumId.HEADLINE,
        _type: "reference",
      },
      headline: {
        _type: headLineData._type,
        kicker: headLineData.kicker,
        header: headLineData.header,
        subHeader: headLineData.subHeader,
      },
    };
  }

  private getContentBlockFields(blockData: ContentBlock): {
    medium: { _ref: string; _type: "reference" };
    block: ContentBlock;
  } {
    return {
      medium: {
        _ref: this.sanityMediumId.CONTENT_BLOCK,
        _type: "reference",
      },
      block: {
        _type: blockData._type,
        header: blockData.header,
        block: blockData.block,
        footNote: blockData.footNote,
      },
    };
  }

  private getListFields(listData: List): {
    medium: { _ref: string; _type: "reference" };
    list: List;
  } {
    return {
      medium: {
        _ref: this.sanityMediumId.LIST,
        _type: "reference",
      },
      list: {
        _type: listData._type,
        header: listData.header,
        list: listData.list,
      },
    };
  }

  private async getPhotographFields(
    photoData: Photograph & { imageFileName: string },
  ): Promise<{
    medium: { _ref: string; _type: "reference" };
    photo: Photograph;
  }> {
    const assetId = await this.handleUpload(photoData.imageFileName, "image");
    return {
      medium: {
        _ref: this.sanityMediumId.PHOTO,
        _type: "reference",
      },
      photo: {
        _type: photoData._type,
        name: photoData.name,
        alt: photoData.alt,
        caption: photoData.caption,
        credit: photoData.credit,
        image: {
          _type: "image",
          asset: {
            _ref: assetId,
            _type: "reference",
          },
        },
      },
    };
  }

  private async getQuoteFields(
    quoteData: Quote & {
      imageFileName?: string;
      secondaryImageFileName?: string;
    },
  ): Promise<{
    medium: { _ref: string; _type: "reference" };
    quote: Quote;
  }> {
    return {
      medium: {
        _ref: this.sanityMediumId.QUOTE,
        _type: "reference",
      },
      quote: {
        _type: quoteData._type,
        person: quoteData.person,
        text: quoteData.text,
        source: quoteData.source,
        credit: quoteData.credit,
        url: quoteData.url,
      },
    };
  }

  private getConverterFields(converterData: Converter): {
    medium: { _ref: string; _type: "reference" };
    converter: Converter;
  } {
    return {
      medium: {
        _ref: this.sanityMediumId.CONVERTER,
        _type: "reference",
      },
      converter: {
        _type: converterData._type,
        cta: converterData.cta,
        description: converterData.description,
        form: converterData.form,
        header: converterData.header,
        legal: converterData.legal,
        social: converterData.social,
        subheader: converterData.subheader,
      },
    };
  }

  async handleUpload(
    fileName: string,
    urlType?: "image" | "video" | "document",
  ): Promise<string> {
    try {
      const folderPath = path.resolve("/tmp", ASSET_FOLDER_NAME_CONSTANT);

      //  Ensure temp-images folder exists, if not, create it
      if (!fs.existsSync(folderPath)) {
        fs.mkdirSync(folderPath, { recursive: true });
      }

      const filePath = path.resolve(folderPath, fileName);

      const writer = fs.createWriteStream(filePath);

      let baseUrl;
      switch (urlType) {
        case "video": {
          baseUrl = CRAFT_CMS_CONSTANTS.VIDEO_BASE_URL;
          break;
        }
        case "document": {
          baseUrl = CRAFT_CMS_CONSTANTS.DOCUMENT_BASE_URL;
          break;
        }
        default: {
          // 'image' or undefined
          baseUrl = CRAFT_CMS_CONSTANTS.IMAGE_BASE_URL;
          break;
        }
      }

      // Download the image and store it in the temp-images folder
      const response = await axios({
        url: `${baseUrl}/${fileName}`,
        method: "GET",
        responseType: "stream",
      });

      response.data.pipe(writer);

      // Ensure the download is complete before proceeding
      await new Promise<void>((resolve, reject) => {
        writer.on("finish", () => {
          // eslint-disable-next-line no-console
          console.log(`File ${fileName} written successfully`);
          resolve();
        });
        writer.on("error", reject);
      });

      const fileBuffer = await fs.promises.readFile(filePath);
      let sanityAssetUrl: string;
      switch (urlType) {
        case "video": {
          sanityAssetUrl = `https://${projectId}.api.sanity.io/${apiVersion}/assets/videos/${dataset}`;
          break;
        }
        case "document": {
          sanityAssetUrl = `https://${projectId}.api.sanity.io/${apiVersion}/assets/files/${dataset}`;
          break;
        }
        default: {
          // 'image' or undefined
          sanityAssetUrl = `https://${projectId}.api.sanity.io/${apiVersion}/assets/images/${dataset}`;
          break;
        }
      }

      const uploadResponse = await fetch(sanityAssetUrl, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/octet-stream",
          Accept: "application/json",
        },
        body: new Uint8Array(fileBuffer),
      });

      if (!uploadResponse.ok) {
        throw new Error(
          `Sanity upload failed with status ${uploadResponse.status}`,
        );
      }

      const assetDocument = await uploadResponse.json();

      fs.unlinkSync(filePath);
      return assetDocument.document._id;
    } catch (error) {
      // eslint-disable-next-line no-console
      console.error("Error uploading image:", error);
      throw new Error("Failed to upload image");
    }
  }
}
export default ContentService;
