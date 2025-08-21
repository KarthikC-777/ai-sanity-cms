/* 
  ⚠️ WARNING 
  TODO: Enable Craft CMS migration API by uncommenting lines 101 and 104
 */
import { htmlToBlocks } from "@sanity/block-tools";
import { Schema } from "@sanity/schema";
import { uuid } from "@sanity/uuid";
import { JSDOM } from "jsdom";
import { NextRequest } from "next/server";
import { Container, Link } from "../../../../../sanity.types";
import {
  SANITY_CONSTANTS_ID,
  SANITY_PATH_ID_CONSTANTS,
  SANITY_TAXONOMY_CONSTANTS,
} from "../../../constants";
import { SANITY_COLLECTION_STATUS } from "../../../enums/sanity.enum";
import { VimeoVideo } from "../../../interfaces/vimeo-video.interface";
import { client } from "../../../lib/client";
import { handleError } from "../../../util/error-handler";
import { VimeoApi } from "../../../util/vimeo-api";
import ContentService from "../../content/services/content.service";
import { CraftSanityMappingsConstant } from "../constants/craft-sanity.constant";
import { IAsset } from "../interfaces/assets.interface";
import {
  AccountItem,
  ArticleBodyItem,
  ArticleBodyItemForImageVideoEmbedded,
  ArticleBodyItemForInlineImages,
  ArticleField,
  IEntries,
  Item,
  IUpdateFields,
  MetricItemField,
  RFPLeftRailIntroDetails,
  StackedListItem,
} from "../interfaces/entries.interface";
import { ITaxonomy } from "../interfaces/taxonomy.interface";

export class CraftToSanityService {
  private folderPath;
  notes: unknown[] = [];
  content: unknown[] = [];
  private accounts: boolean | [AccountItem];
  private output: boolean | [AccountItem];
  private industry: boolean | [AccountItem];
  private caseStudy: boolean | [IEntries];
  private contentService: ContentService;
  private vimeoApi: VimeoApi;
  private videoCount = 1;

  constructor() {
    this.folderPath = "ct-craft-json";
    this.accounts = false;
    this.output = false;
    this.industry = false;
    this.caseStudy = false;
    this.contentService = new ContentService();
    this.vimeoApi = new VimeoApi();
  }

  async getAccounts() {
    if (!this.accounts) {
      const response = await fetch(
        `http://localhost:3000/ct-craft-json/categories_account.json`,
      );
      this.accounts = await response.json();
    }
    return this.accounts;
  }

  async getOutput() {
    if (!this.output) {
      const response = await fetch(
        `http://localhost:3000/ct-craft-json/taxonomy_output.json`,
      );
      this.output = await response.json();
    }
    return this.output;
  }

  async getIndustries() {
    if (!this.industry) {
      const response = await fetch(
        `http://localhost:3000/ct-craft-json/taxonomy_industry.json`,
      );
      this.industry = await response.json();
    }
    return this.industry;
  }

  async getCaseStudy() {
    if (!this.caseStudy) {
      const response = await fetch(
        `http://localhost:3000/ct-craft-json/case_study_prod_live.json`,
      );
      this.caseStudy = await response.json();
    }

    return this.caseStudy;
  }

  getSchemaType(type: string) {
    /* ------This very Imp when you added new schema type------*/
    /* 
      ⚠️ WARNING 
      TODO: Enable Craft CMS migration API by uncommenting lines 101 and 104
    */
    // const types = [collection, video, metric, fileAsset];
    const schema = Schema.compile({
      name: type === "collection",
      // types
      types: [],
    });
    return schema
      .get("collection")
      .fields.find((field: { name: string }) => field.name === "notes").type;
  }

  async getContent(item: ArticleBodyItem, assetData: IAsset[]) {
    switch (
      CraftSanityMappingsConstant[
        item.type as keyof typeof CraftSanityMappingsConstant
      ]
    ) {
      case "CONTENTBLOCK": {
        // eslint-disable-next-line no-console
        console.log("migrating content block");

        const blockContentType = this.getSchemaType("block");
        const htmlText = item.fields.text || "";
        return htmlToBlocks(htmlText, blockContentType, {
          parseHtml: (html) => new JSDOM(html).window.document,
        });
      }

      case "QUOTE": {
        // eslint-disable-next-line no-console
        console.log("migrating quote");
        const blockContentType = this.getSchemaType("block");
        const htmlText = `${item.fields.blurb?.includes("<p>") ? item.fields.blurb.replace("<p>", "<blockquote>").replace("</p>", "</blockquote>") : "<blockquote>" + item.fields.blurb + "</blockquote>"} ${item.fields.pullQuoteSource ?? ""} ${item.fields.description ?? ""}`;
        return htmlToBlocks(htmlText, blockContentType, {
          parseHtml: (html) => new JSDOM(html).window.document,
        });
      }

      case "LIST": {
        // eslint-disable-next-line no-console
        console.log("migrating list");
        const listContentType = this.getSchemaType("list");
        const listItems = item.fields.listItem || {};

        const lists = Object.values(listItems).map((listItem) => {
          return htmlToBlocks(listItem.fields.text, listContentType, {
            parseHtml: (html) => new JSDOM(html).window.document,
          });
        });

        return lists.map((list) => {
          const firstItem = list[0];
          return {
            ...firstItem,
            listItem:
              item.fields.listType === "bulleted"
                ? "bullet"
                : item.fields.listType === "numbered"
                  ? "number"
                  : undefined,
            level: 1,
          };
        });
      }

      case "HEADLINE": {
        // eslint-disable-next-line no-console
        console.log("migrating headline");
        const blockContentType = this.getSchemaType("block");
        const htmlText = `<h2>${item.fields.chapterMarkerTitle}</h2>`;
        return htmlToBlocks(htmlText, blockContentType, {
          parseHtml: (html) => new JSDOM(html).window.document,
        });
      }

      case "CAROUSEL_IMAGE":
      case "ALTERNATING_ZOOM_MODULE_IMAGE":
      case "ZOOMING_IMAGE_BREAKER_IMAGE": {
        // eslint-disable-next-line no-console
        console.log("migrating image carousel/altering/zooming image");
        const assetValues = this.extractAssetsFromItem(item);
        await this.handleImageAssetUploadAndPushToNotes(assetValues, assetData);
        break;
      }

      case "INLINE_PORTRAIT_IMAGE":
      case "SCROLL_JACK_MODULE_IMAGE": {
        // eslint-disable-next-line no-console
        console.log("migrating  inline-portrait/scroll-jack image");
        const assetValues = this.extractAssetFromFields(
          item as ArticleBodyItemForInlineImages,
        );
        await this.handleImageAssetUploadAndPushToNotes(assetValues, assetData);
        break;
      }

      case "FULL_WIDTH_MEDIA_EMBED_IMAGE_VIMEO":
      case "MEDIA_EMBED_IMAGE_VIDEO_UPLOADED": {
        // eslint-disable-next-line no-console
        console.log("migrating  full-width media embed image");
        const { imageAsset, videoAsset } = this.extractAssetFromMediaEmbedded(
          item as ArticleBodyItemForImageVideoEmbedded,
        );

        await this.handleVideoAssetUploadAndPushToNotes(videoAsset);
        await this.handleImageAssetUploadAndPushToNotes(imageAsset, assetData);

        break;
      }

      case "FEATURED_ENTRY": {
        // eslint-disable-next-line no-console
        console.log("migrating FeaturedEntries image");
        const featureModuleImageSet = item.fields.featuresModule;
        if (featureModuleImageSet && featureModuleImageSet?.length > 0) {
          await this.handleImageAssetUploadAndPushToNotes(
            featureModuleImageSet,
            assetData,
          );
        }
        break;
      }
      case "METRIC": {
        // eslint-disable-next-line no-console
        console.log("migrating  metric breaker");

        const metricContent = [];
        for (const keys of Object.keys(
          item.fields.metricsCards as unknown as {
            [key: string]: MetricItemField;
          },
        )) {
          const metricItemFields = (
            item.fields.metricsCards as unknown as {
              [key: string]: MetricItemField;
            }
          )[keys];

          const metricItem = {
            name:
              metricItemFields.fields.cardDescription
                .replace("<p>", "")
                .replace("</p>", "")
                .replace("<strong>", "")
                .replace("</strong>", "") || "",
            prefix: metricItemFields.fields.textBeforeDigits || "",
            value: metricItemFields.fields.digits?.toString(),
            suffix: metricItemFields.fields.textAfterDigits || "",
            _key: uuid(),
            _type: "metric",
          };
          metricContent.push(metricItem);
        }
        return metricContent;
      }
      case "STACKED_LIST": {
        // eslint-disable-next-line no-console
        console.log("migrating STACKED LIST");

        const blockContentType = this.getSchemaType("block");
        const heading = item.fields.stackedListFieldTitle;
        let convertedTitleBlock;
        if (heading) {
          const htmlText = `<h2>${heading}</h2>`;
          convertedTitleBlock = htmlToBlocks(htmlText, blockContentType, {
            parseHtml: (html) => new JSDOM(html).window.document,
          }).map((block) => ({
            ...block,
            style: "h2",
          }));
        }
        const listItems = item.fields
          ?.stackedListFieldListItems as unknown as ArticleField;

        const blocks = Object.values(listItems).flatMap(
          (listItem: StackedListItem) => {
            const titleHtml = listItem.fields.slfListItemTitle || "";
            const bodyHtml = listItem.fields.slfListItemBody || "";

            const titleBlocks = htmlToBlocks(titleHtml, blockContentType, {
              parseHtml: (html: string) => new JSDOM(html).window.document,
            }).map((block) => ({
              ...block,
              style: "h2",
            }));

            const bodyBlocks = htmlToBlocks(bodyHtml, blockContentType, {
              parseHtml: (html: string) => new JSDOM(html).window.document,
            }).map((block) => ({
              ...block,
              style: "normal",
            }));

            if (
              titleBlocks.length > 0 &&
              titleBlocks[0]._type === "block" &&
              "children" in titleBlocks[0]
            ) {
              // eslint-disable-next-line @typescript-eslint/no-explicit-any
              (titleBlocks[0] as any).listItem = "bullet";
            }

            return [...titleBlocks, ...bodyBlocks];
          },
        );

        return convertedTitleBlock
          ? [...convertedTitleBlock, ...blocks]
          : [...blocks];
      }

      default: {
        break;
      }
    }
  }

  async migrateCraftToSanityForEntriesFile(
    jsonData: IEntries,
    assetData: IAsset[],
    assetDocumentData: IAsset[],
    pathRef: string,
  ) {
    try {
      this.notes = [];
      this.content = [];
      const accounts = await this.getAccounts();
      const outputs = await this.getOutput();
      const industries = await this.getIndustries();

      let description = "";

      if (
        jsonData.articleHeaderRequiredEyebrow ||
        jsonData.articleHeaderNoEyebrow ||
        jsonData.articleHeaderTitleOnly
      ) {
        const eyebrow = jsonData?.articleHeaderRequiredEyebrow
          ? Object.values(jsonData.articleHeaderRequiredEyebrow)[0]
          : jsonData?.articleHeaderNoEyebrow
            ? Object.values(jsonData.articleHeaderNoEyebrow)[0]
            : Object.values(jsonData.articleHeaderTitleOnly)[0];

        if (eyebrow?.fields?.articleTitle) {
          const blockContentType = this.getSchemaType("block");

          const fragmentText = JSDOM.fragment(
            eyebrow.fields.articleTitle,
          ).textContent;

          description = fragmentText === null ? "" : fragmentText;

          const eyebrowBlock = htmlToBlocks(
            eyebrow.fields.articleTitle
              .replace("<p>", "<h1>")
              .replace("</p>", "</h1>"),
            blockContentType,
            {
              parseHtml: (html) => new JSDOM(html).window.document,
            },
          );
          this.notes.push(...eyebrowBlock);
        }

        const imageBlock = eyebrow?.fields?.imageBackground;
        if (imageBlock) {
          await this.handleImageAssetUploadAndPushToNotes(
            imageBlock,
            assetData,
          );
        }

        const videoBlock = eyebrow?.fields?.videoBackgroundDesktop;
        if (videoBlock) {
          await this.handleVideoAssetUploadAndPushToNotes([
            {
              name: "",
              asset: videoBlock,
            },
          ]);
        }
        const videoBlockTablet = eyebrow?.fields?.videoBackgroundTablet;
        if (videoBlockTablet) {
          await this.handleVideoAssetUploadAndPushToNotes([
            {
              name: "",
              asset: videoBlockTablet,
            },
          ]);
        }
        const videoBlockMobile = eyebrow?.fields?.videoBackgroundMobile;
        if (videoBlockMobile) {
          await this.handleVideoAssetUploadAndPushToNotes([
            {
              name: "",
              asset: videoBlockMobile,
            },
          ]);
        }
      }

      if (
        pathRef === SANITY_PATH_ID_CONSTANTS.RFP &&
        jsonData.curatedPortfolioHeader
      ) {
        // eslint-disable-next-line no-console
        console.log("migrating curated portfolio header");

        const curatedPortfolioData = Object.values(
          jsonData.curatedPortfolioHeader,
        );

        for (const { fields } of curatedPortfolioData) {
          if (!fields) continue;

          const { partnershipLogo, pageTitle, imageBackground } = fields;

          if (partnershipLogo) {
            await this.handleImageAssetUploadAndPushToNotes(
              partnershipLogo,
              assetData,
            );
          }

          if (pageTitle) {
            const blockContentType = this.getSchemaType("block");
            const curatedPortfolioItemPageTitle = htmlToBlocks(
              pageTitle.replace("<p>", "<h1>").replace("</p>", "</h1>"),
              blockContentType,
              { parseHtml: (html) => new JSDOM(html).window.document },
            );
            this.notes.push(...curatedPortfolioItemPageTitle);
          }

          if (imageBackground) {
            await this.handleImageAssetUploadAndPushToNotes(
              imageBackground,
              assetData,
            );
          }
        }
      }

      if (jsonData?.externalLink) {
        const blockContentType = this.getSchemaType("link");
        const htmlText = `<a href="${jsonData.externalLink}">${jsonData.externalLink}</a>`;
        const textBlock = htmlToBlocks(htmlText, blockContentType, {
          parseHtml: (html) => new JSDOM(html).window.document,
        });

        this.notes.push(...textBlock);
      }

      if (
        // pathRef === SANITY_PATH_ID_CONSTANTS.RFP &&
        jsonData.leftRailIntroDetails
      ) {
        // eslint-disable-next-line no-console
        console.log("migrating left rail intro details");

        const rfpData =
          jsonData.leftRailIntroDetails as RFPLeftRailIntroDetails;
        for (const item of Object.keys(rfpData)) {
          const itemData = rfpData[item];
          switch (itemData.type) {
            case "Links": {
              {
                if (itemData.fields && itemData.fields.linkItem) {
                  for (const linkItemKeys of Object.keys(
                    itemData.fields.linkItem,
                  )) {
                    const linkItem = itemData.fields.linkItem[linkItemKeys];

                    const linkContainer: Container = {
                      _id: uuid(),
                      name: linkItem.fields.linkLabel ?? "",
                      _type: "container",
                      _rev: "",
                      medium: {
                        _ref: "b7608357-99ce-4e58-b014-61cbf8963c0a", // Link Id
                        _type: "reference",
                      },
                      link: {
                        _type: "link",
                        label: linkItem.fields.linkLabel ?? "",
                        url: linkItem.fields.linkUrl ?? "",
                        name: linkItem.fields.linkLabel ?? "",
                        description: linkItem.fields.linkSecondary ?? "",
                      },
                      _createdAt: new Date().toISOString(),
                      _updatedAt: new Date().toISOString(),
                    };
                    const response = await client.create({
                      ...linkContainer,
                    });
                    this.content.push({
                      _key: uuid(),
                      _ref: response._id,
                      _type: "reference",
                    });
                  }
                }
              }
              break;
            }
            case "resources": {
              if (itemData.fields && itemData.fields.resourceItem) {
                for (const resourceKey of Object.keys(
                  itemData.fields.resourceItem,
                )) {
                  const resourceItem =
                    itemData.fields.resourceItem[resourceKey];
                  if (
                    resourceItem.fields.assetLink &&
                    resourceItem.fields.assetLink[0]
                  ) {
                    await this.handleDocumentAssetUpload(
                      resourceItem.fields.assetLink,
                      assetDocumentData,
                    ).then((assetId) => {
                      this.notes.push({
                        _key: uuid(),
                        _type: "fileAsset",
                        file: {
                          _type: "file",
                          asset: {
                            _type: "reference",
                            _ref: assetId,
                          },
                        },
                        resourceTitle: resourceItem.fields.resourceTitle,
                        resourceName: resourceItem.fields.resourceName,
                      });
                    });
                  }
                }
              }
              break;
            }
            case "OpenWyswyg": {
              if (itemData?.fields?.contentArea) {
                const blockContentType = this.getSchemaType("block");
                const detailBlock = htmlToBlocks(
                  itemData.fields.contentArea,
                  blockContentType,
                  {
                    parseHtml: (html) => new JSDOM(html).window.document,
                  },
                );
                this.notes.push(...detailBlock);
              }
              break;
            }
          }
        }
      }

      if (jsonData.articleBody) {
        for (const item of Object.values(jsonData.articleBody)) {
          const blocks = await this.getContent(item, assetData);

          if (blocks) {
            this.notes.push(...blocks);
          }
        }
      }

      let company;
      if (jsonData.accountParent && typeof accounts !== "boolean") {
        const accountId = Number(jsonData.accountParent[0]);
        const account = accounts.find((a: AccountItem) => a.id === accountId);

        if (account) {
          company = await client.fetch(`*[_type=="company" && name==$name]`, {
            name: account.title,
          });
        }
      }

      if (company && company.length > 0) {
        company = company[0]._id;
      }

      const deliverables: string[] = [];

      if (jsonData.outputCategory && typeof outputs !== "boolean") {
        const outputIds = new Set<number>(jsonData.outputCategory.map(Number));

        const filteredOutput = outputs.filter((o: AccountItem) =>
          outputIds.has(o.id),
        );

        if (filteredOutput?.length > 0) {
          const deliverableResults = await Promise.all(
            filteredOutput.map(async (output: AccountItem) => {
              const result = await client.fetch(
                `*[_type=="deliverable" && name==$name]`,
                { name: output.title },
              );
              return result.length > 0 ? result[0]._id : undefined;
            }),
          );

          deliverables.push(...deliverableResults.filter(Boolean));
        }
      }

      const industry: string[] = [];

      if (jsonData.taxonomy && typeof industries !== "boolean") {
        const industryId = new Set<number>(jsonData.taxonomy.map(Number));

        const filteredIndustry = industries.filter((o: AccountItem) =>
          industryId.has(o.id),
        );

        if (filteredIndustry?.length > 0) {
          const IndustryResults = await Promise.all(
            filteredIndustry.map(async (i: AccountItem) => {
              const result = await client.fetch(
                `*[_type=="industry" && name==$name]`,
                { name: i.title },
              );
              return result.length > 0 ? result[0]._id : undefined;
            }),
          );

          industry.push(...IndustryResults.filter(Boolean));
        }
      }

      let seoMetaTitle: string | null = "";
      let seoMetaDescription: string | null = "";
      let seoImageContainerReferenceID: string | undefined = "";
      // SEO for RFP page
      if (
        jsonData?.socialMetaSection &&
        Object.keys(jsonData.socialMetaSection).length > 0
      ) {
        const seoData = jsonData.socialMetaSection;
        const seoKey = Object.keys(seoData)[0];
        const seoDataValue = seoData[seoKey];
        const seoMetaImage: string[] = seoDataValue?.fields?.metaImage;
        seoMetaTitle = seoDataValue?.fields?.metaTitle ?? "";
        seoMetaDescription = seoDataValue?.fields?.metaDescription ?? "";

        if (seoMetaImage?.length > 0) {
          seoImageContainerReferenceID =
            await this.handleImageAssetUploadAndCreateContainer(
              seoMetaImage,
              assetData,
            );
        }
      }
      let curatedPassword = "";
      if (
        jsonData.curatedPortfolioAuthorization &&
        pathRef === SANITY_PATH_ID_CONSTANTS.RFP
      ) {
        const keys = Object.keys(jsonData.curatedPortfolioAuthorization);
        const firstKey = keys[0];
        const value = jsonData.curatedPortfolioAuthorization[firstKey];

        curatedPassword = value?.fields?.curatedPortfolioPassword;
      }

      const collection = {
        _id: `drafts.${jsonData.uid || uuid()}`,
        _type: "collection",
        published: jsonData.postDate,
        _createdAt: jsonData.dateCreated,
        _rev: "",
        title: jsonData.title,
        description,
        legacyUrl: jsonData.uri,
        slug: {
          current: jsonData.slug,
          _type: "slug",
        },
        path: {
          _ref: pathRef,
          _type: "reference",
        },
        seo: {
          metaTitle: seoMetaTitle,
          metaDescription: seoMetaDescription,
          openGraph: {
            title: seoMetaTitle,
            description: seoMetaDescription,
            _type: "openGraph",
            ...(seoImageContainerReferenceID && {
              photo: {
                _ref: seoImageContainerReferenceID,
                _type: "reference",
              },
            }),
          },
          _type: "seo",
        },
        client:
          company && typeof company === "string"
            ? {
                _ref: company,
                _type: "reference",
              }
            : undefined,
        deliverables:
          deliverables?.length > 0
            ? deliverables.map((deliverable) => ({
                _ref: deliverable,
                _type: "reference",
                _key: uuid(),
              }))
            : undefined,
        industries:
          industry?.length > 0
            ? industry.map((eachIndustry) => ({
                _ref: eachIndustry,
                _type: "reference",
                _key: uuid(),
              }))
            : undefined,
        notes: this.notes,
        content: this.content,
        status: SANITY_COLLECTION_STATUS.WRITING,
        ...(pathRef === SANITY_PATH_ID_CONSTANTS.RFP && {
          protected: true,
          password: curatedPassword,
        }),
      };

      const createdDocument = await client.createOrReplace(collection);
      return createdDocument._id;
    } catch (error: unknown) {
      if (error instanceof Error) {
        // eslint-disable-next-line no-console
        console.log("error", error.message);
      }
      return handleError(error);
    }
  }
  private async handleImageAssetUploadAndPushToNotes(
    assetIds: string[],
    assetData: { id: string; filename: string }[],
  ) {
    for (const assetId of assetIds) {
      const assetDetails = assetData.find((asset) => asset.id === assetId);

      if (assetDetails) {
        const uploadedAssetId = await this.contentService.handleUpload(
          assetDetails.filename,
          "image",
        );

        const image = {
          _key: uuid(),
          _type: "image",
          asset: {
            _type: "reference",
            _ref: uploadedAssetId,
          },
        };

        this.notes.push(image);
      }
    }
  }
  private async handleImageAssetUploadAndCreateContainer(
    assetIds: string[],
    assetData: { id: string; filename: string }[],
  ): Promise<string | undefined> {
    for (const assetId of assetIds) {
      const assetDetails = assetData.find((asset) => asset.id === assetId);

      if (assetDetails) {
        const uploadedAssetId = await this.contentService.handleUpload(
          assetDetails.filename,
          "image",
        );
        const container = await client.create({
          _type: "container",
          name: uploadedAssetId,
          medium: {
            _type: "reference",
            _ref: SANITY_CONSTANTS_ID.DEVELOP.PHOTO,
          },
          photo: {
            name: assetDetails.filename,
            alt: assetDetails.filename,
            _type: "photograph",
            image: {
              _key: uuid(),
              _type: "image",
              asset: {
                _ref: uploadedAssetId,
                _type: "reference",
              },
            },
          },
        });
        return container._id;
      }
    }
  }

  private async handleDocumentAssetUpload(
    assetIds: string[],
    assetData: { id: string; filename: string }[],
  ) {
    for (const assetId of assetIds) {
      const assetDetails = assetData.find((asset) => asset.id === assetId);

      if (assetDetails) {
        const uploadedAssetId = await this.contentService.handleUpload(
          assetDetails.filename,
          "document",
        );

        return uploadedAssetId;
      }
    }
  }

  private async handleVideoAssetUploadAndPushToNotes(
    videoAssets: { name: string; asset: string }[],
  ) {
    for (const videoAsset of videoAssets) {
      this.vimeoApi
        .fetchVimeoVideoDetails(videoAsset.asset)
        .then((videoDetails) => {
          if (videoDetails) {
            const resolutions = videoDetails.files
              ?.map((file) => ({
                width: file.width,
                height: file.height,
                link: file.link,
                _key: `${file.width}x${file.height}`,
              }))
              .filter(
                (file) => file.width !== undefined && file.height !== undefined,
              );

            const vimeoVideoInfo: VimeoVideo = {
              _type: "vimeoVideo",
              vimeoId: videoDetails.uri.split("/").pop() || "",
              uri: videoDetails.uri,
              name: videoDetails.name,
              description: videoDetails.description || "",
              thumbnail: videoDetails.pictures?.sizes?.[2]?.link || "",
              duration: videoDetails.duration || 0,
              resolutions,
            };

            const video = {
              _key: uuid(),
              _type: "video",
              name:
                videoAsset?.name?.replace("<p>", "").replace("</p>", "") ||
                `Vimeo Video ${this.videoCount}`,
              vimeo: vimeoVideoInfo,
            };
            this.videoCount++;
            this.notes.push(video);
          }
        });
    }
  }

  extractAssetsFromItem = (item: ArticleBodyItem): string[] => {
    const assetValues: string[] = [];

    // Check if item.fields is of type ArticleField and has an `item` field of type AlternatingZoomModule
    if ("item" in item.fields && item.fields.item) {
      const alternatingZoomModule = item.fields.item as unknown as Item;

      // Loop over the `item` entries in AlternatingZoomModuleFields
      for (const key in alternatingZoomModule) {
        const keyItem = alternatingZoomModule[key];

        // Ensure keyItem has fields and the asset is an array
        if (keyItem.fields && Array.isArray(keyItem.fields.asset)) {
          assetValues.push(...keyItem.fields.asset);
        }
      }
    }

    return assetValues;
  };

  extractAssetFromFields = (item: ArticleBodyItemForInlineImages) => {
    const assetValues: string[] = [];

    // Check if fields is of type ItemFields and if asset exists as an array
    if ("asset" in item.fields && Array.isArray(item.fields.asset)) {
      assetValues.push(...item.fields.asset);
    }
    return assetValues;
  };

  extractAssetFromMediaEmbedded = (
    item: ArticleBodyItemForImageVideoEmbedded,
  ): {
    videoAsset: { name: string; asset: string }[];
    imageAsset: string[];
  } => {
    const vimeoAssetValue: { name: string; asset: string }[] = [];
    const imageAssetValues: string[] = [];

    if ("imageAsset" in item.fields && Array.isArray(item.fields.imageAsset)) {
      imageAssetValues.push(...item.fields.imageAsset);
    }

    if ("videoAsset" in item.fields && item.fields.videoAsset !== null) {
      vimeoAssetValue.push({
        name: item.fields.videoTitle ?? "",
        asset: item.fields.videoAsset,
      });
    }
    return { videoAsset: vimeoAssetValue, imageAsset: imageAssetValues };
  };

  async fetchCraftToSanityForEntriesFile(fileName: string, req: NextRequest) {
    try {
      const baseUrl = req.nextUrl.origin;
      const cookie = req.cookies.get("_vercel_jwt");
      const response = await fetch(`${baseUrl}/ct-craft-json/${fileName}`, {
        headers: {
          Cookie: cookie ? `${cookie.name}=${cookie.value}` : "",
        },
      });
      if (response.status === 404) {
        return false;
      }

      return await response?.json();
    } catch (error) {
      // eslint-disable-next-line no-console
      console.error("Error fetching file:", error);
      return false;
    }
  }

  async taxonomyMigration(jsonData: ITaxonomy, type: string) {
    try {
      const taxonomyConfig: Record<
        string,
        { _type: string; fields: Record<string, unknown> }
      > = {
        [SANITY_TAXONOMY_CONSTANTS.Industry]: (() => {
          const socialMetaKey = Object.keys(
            jsonData?.socialMetaSection || {},
          )[0];
          const socialMeta =
            jsonData?.socialMetaSection?.[socialMetaKey]?.fields || {};

          return {
            _type: "industry",
            fields: {
              description: socialMeta.metaDescription || "",
              name: jsonData?.title,
              slug: {
                _type: "slug",
                current: jsonData.slug,
              },
            },
          };
        })(),

        [SANITY_TAXONOMY_CONSTANTS.Deliverable]: (() => {
          const socialMetaKey = Object.keys(
            jsonData?.socialMetaSection || {},
          )[0];
          const socialMeta =
            jsonData?.socialMetaSection?.[socialMetaKey]?.fields || {};

          return {
            _type: "deliverable",
            fields: {
              description: socialMeta.metaDescription || "",
              name: jsonData.title,
              slug: {
                _type: "slug",
                current: jsonData.slug,
              },
            },
          };
        })(),
      };

      const config = taxonomyConfig[type];
      if (!config) {
        // eslint-disable-next-line no-console
        console.error(`Unsupported taxonomy type: ${type}`);
        return;
      }

      const taxonomyData = {
        _createdAt: new Date().toISOString(),
        _id: `drafts.${jsonData.uid || uuid()}`,
        _rev: "",
        _updatedAt: new Date().toISOString(),
        ...config.fields,
        _type: config._type,
      };

      const createdDocument = await client.createOrReplace(taxonomyData);
      return createdDocument._id;
    } catch (error) {
      // eslint-disable-next-line no-console
      console.error("Error during taxonomy migration:", error);
    }
  }

  async collectionTaxonomyUpdate(
    collectionID: string,
    collectionEntriesData: IEntries,
    taxonomyEntries: ITaxonomy[],
  ) {
    try {
      // OUTPUT or DELIVERABLE TAXONOMY
      if (collectionEntriesData.outputCategory) {
        // eslint-disable-next-line no-console
        console.log("Inside the output taxonomy update");

        const outputTaxonomyId = collectionEntriesData.outputCategory;
        for (const id of outputTaxonomyId) {
          // eslint-disable-next-line no-console
          console.log("processing for output taxonomy id", id);

          const filteredTaxonomy = taxonomyEntries.find(
            (taxonomy) => taxonomy.id.toString() === id,
          );

          if (filteredTaxonomy) {
            const fetchTaxonomy: { _id: string }[] = await client.fetch(
              `*[_type == "deliverable" && _id == $id]`,
              { id: filteredTaxonomy.uid },
            );

            if (fetchTaxonomy.length === 0) {
              // eslint-disable-next-line no-console
              console.error("On Sanity Taxonomy not found for ID :", id);
            } else {
              // eslint-disable-next-line no-console
              console.log("Taxonomy found for ID:", id);

              client.patch(collectionID).set({
                output: {
                  _type: "reference",
                  _ref: fetchTaxonomy[0]._id,
                  _key: uuid(),
                },
              });
            }
          }
        }
      }
    } catch (error) {
      // eslint-disable-next-line no-console
      console.error("error", error);

      return false;
    }
  }

  async updateCollection(
    removedDraftCollectionId: string,
    collectionId: string,
    collectionEntriesData: IEntries,
    updateFields: IUpdateFields,
  ) {
    try {
      const collection = await client.fetch(
        `*[_type == "collection" && _id == $id]`,
        { id: removedDraftCollectionId },
      );

      if (collection.length === 0) {
        return false;
      }

      const legacyUrl = updateFields.legacyUrl
        ? collectionEntriesData.uri
        : collection?.[0]?.legacyUrl;

      const value = await client
        .patch(collectionId)
        .set({ legacyUrl: legacyUrl })
        .commit();

      return value;
    } catch (error) {
      // eslint-disable-next-line no-console
      console.error("error", error);
      return false;
    }
  }

  async updateCuratedPackage(
    collectionEntriesData: IEntries,
    caseStudyData: boolean | IEntries[],
    collectionID: string,
  ) {
    try {
      if (
        !collectionEntriesData.curatedPackage ||
        typeof caseStudyData === "boolean"
      ) {
        return;
      }
      // eslint-disable-next-line no-console
      console.log("migrating curated package");
      const curatedPackage = collectionEntriesData.curatedPackage;
      const cardReferenceArray: IEntries[] = [];

      for (const sectionKey of Object.keys(curatedPackage)) {
        const cardItems = curatedPackage[sectionKey]?.fields?.cards;

        if (!cardItems) continue;

        for (const cardKey of Object.keys(cardItems)) {
          const cardEntryIds = cardItems[cardKey]?.fields?.cardEntry;

          if (cardEntryIds?.length) {
            const uniqueIds = new Set(cardEntryIds.map(Number));
            const matchedCards = caseStudyData.filter((c) =>
              uniqueIds.has(c.id),
            );
            cardReferenceArray.push(...matchedCards);
          }
        }
      }

      if (cardReferenceArray.length === 0) return;

      const createLink = (card: IEntries): Link => ({
        _id: uuid(),
        _type: "link",
        label: `Case Study ${card.title}`,
        name: `Case Study ${card.title}`,
        description: "Link to Case Study",
        url: `/work/${card.slug}`,
        _createdAt: new Date().toISOString(),
        _updatedAt: new Date().toISOString(),
        _rev: "",
      });

      const linksContainer = await Promise.all(
        cardReferenceArray.map(async (card) => {
          const link = createLink(card);
          return client.create(link);
        }),
      );

      const linkRefs = linksContainer.map((link) => link._id);

      if (linkRefs.length === 0) return;

      const feedContainer: Container = {
        _id: uuid(),
        _type: "container",
        name: `Case study link Container for ${collectionEntriesData.title} `,
        _createdAt: new Date().toISOString(),
        _updatedAt: new Date().toISOString(),
        _rev: "",
        converter: {
          _type: "converter",
          apiEndpoint: "/api/newsletter",
        },
        feed: {
          _type: "feed",
          links: linkRefs.map((ref) => ({
            _key: uuid(),
            _ref: ref,
            _type: "reference",
          })),
        },
        medium: {
          _ref: SANITY_CONSTANTS_ID.STAGING.FEED,
          _type: "reference",
        },
      };

      const feedResponse = await client.create(feedContainer);

      const response = await client
        .patch(collectionID)
        .setIfMissing({ content: [] })
        .append("content", [
          {
            _type: "reference",
            _ref: feedResponse._id,
            _key: uuid(),
          },
        ])
        .commit();
      // eslint-disable-next-line no-console
      console.log("Migration completed for curated package id", response._id);
      return response._id;
    } catch {
      return false;
    }
  }
}
