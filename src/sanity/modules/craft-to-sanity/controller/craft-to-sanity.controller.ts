import { NextRequest } from "next/server";
import {
  SANITY_PATH_ID_CONSTANTS,
  SANITY_TAXONOMY_CONSTANTS,
} from "../../../constants";
import {
  handleError,
  throwNotFoundError,
  throwValidationError,
} from "../../../util/error-handler";
import { IAsset } from "../interfaces/assets.interface";
import { IEntries, IUpdateFields } from "../interfaces/entries.interface";
import { ITaxonomy } from "../interfaces/taxonomy.interface";
import { CraftToSanityService } from "../services/craft-to-sanity.service";

export class CraftToSanityController {
  private craftToSanityService: CraftToSanityService;

  constructor() {
    this.craftToSanityService = new CraftToSanityService();
  }

  migrateCraftToSanity = async (
    fileName: string,
    assetFileName: string,
    assetDocumentFileName: string,
    pathRef: string,
    req: NextRequest,
    startIndex?: number,
    itemLength?: number,
  ) => {
    try {
      type PathRef =
        (typeof SANITY_PATH_ID_CONSTANTS)[keyof typeof SANITY_PATH_ID_CONSTANTS];
      if (
        !Object.values(SANITY_PATH_ID_CONSTANTS).includes(pathRef as PathRef)
      ) {
        throwValidationError(
          "Invalid pathRef value. It must match one of the predefined constants.",
        );
      }
      const encoder = new TextEncoder();
      const stream = new TransformStream();
      const writer = stream.writable.getWriter();

      const response = new Response(stream.readable, {
        headers: {
          "Content-Type": "text/event-stream",
          "Cache-Control": "no-cache",
          Connection: "keep-alive",
        },
      });
      let count = 1;
      // Process migration in background
      (async () => {
        try {
          const jsonData: IEntries[] =
            await this.craftToSanityService.fetchCraftToSanityForEntriesFile(
              fileName,
              req,
            );

          if (!jsonData || jsonData.length === 0) {
            throwNotFoundError(`file ${fileName} is not found`);
          }

          const assetData: IAsset[] =
            await this.craftToSanityService.fetchCraftToSanityForEntriesFile(
              assetFileName,
              req,
            );

          const assetDocumentData: IAsset[] =
            await this.craftToSanityService.fetchCraftToSanityForEntriesFile(
              assetDocumentFileName,
              req,
            );

          if (!assetData || assetData.length === 0) {
            throwNotFoundError(`asset data file is not found`);
          }
          // eslint-disable-next-line no-console
          console.log("Performing migration for content index:", startIndex);
          // TODO: Remove this splice once the video asset migration is completed for all content
          const testData = jsonData.splice(startIndex || 0, itemLength || 5);

          for (const item of testData) {
            // eslint-disable-next-line no-console
            console.log("Performing migration for content title:", item.title);
            // eslint-disable-next-line no-console
            console.log(
              "Performing migration for content postDate:",
              item.postDate,
            );

            const migratedId =
              await this.craftToSanityService.migrateCraftToSanityForEntriesFile(
                item,
                assetData,
                assetDocumentData,
                pathRef,
              );

            const update = {
              statusCode: 201,
              message: `Document-${count}: Migration completed for ID: ${migratedId}`,
              id: migratedId,
            };

            await writer.write(
              encoder.encode(`data: ${JSON.stringify(update)}\n\n`),
            );
            count++;
            // Add small delay to ensure proper streaming
            await new Promise((resolve) => setTimeout(resolve, 1000));
          }

          // Send completion message
          await writer.write(
            encoder.encode(
              `data: ${JSON.stringify({
                statusCode: 201,
                message: "All migrations completed",
              })}\n\n`,
            ),
          );
          await writer.close();
        } catch (error: unknown) {
          await writer.write(
            encoder.encode(
              `data: ${JSON.stringify({
                statusCode:
                  error instanceof Error && "status" in error
                    ? (error as unknown as { status: number }).status
                    : 500,
                message:
                  error instanceof Error
                    ? error.message
                    : "Internal Server Error",
              })}\n\n`,
            ),
          );
          await writer.close();
        }
      })();

      return response;
    } catch (error) {
      return handleError(error);
    }
  };

  taxonomyMigration = async (
    fileName: string,
    type: string,
    req: NextRequest,
    startIndex = 0,
    itemLength = 5,
  ) => {
    try {
      type SanityTaxonomyType =
        (typeof SANITY_TAXONOMY_CONSTANTS)[keyof typeof SANITY_TAXONOMY_CONSTANTS];

      if (
        !Object.values(SANITY_TAXONOMY_CONSTANTS).includes(
          type as SanityTaxonomyType,
        )
      ) {
        throwValidationError(
          "Invalid type value. It must match one of the predefined constants.",
        );
      }

      const encoder = new TextEncoder();
      const stream = new TransformStream();
      const writer = stream.writable.getWriter();

      const response = new Response(stream.readable, {
        headers: {
          "Content-Type": "text/event-stream",
          "Cache-Control": "no-cache",
          Connection: "keep-alive",
        },
      });

      let count = 1;

      // Process migration in background
      (async () => {
        try {
          const jsonData: ITaxonomy[] =
            await this.craftToSanityService.fetchCraftToSanityForEntriesFile(
              fileName,
              req,
            );

          if (!jsonData || jsonData.length === 0) {
            throwNotFoundError(`File ${fileName} not found.`);
          }

          const testData = jsonData.slice(startIndex, startIndex + itemLength);

          for (const item of testData) {
            const migratedId =
              await this.craftToSanityService.taxonomyMigration(item, type);

            const update = {
              statusCode: 201,
              message: `Document-${count}: Taxonomy Migration completed for ID: ${migratedId}`,
              id: migratedId,
            };

            await writer.write(
              encoder.encode(`data: ${JSON.stringify(update)}\n\n`),
            );
            count++;
            await new Promise((resolve) => setTimeout(resolve, 1000)); // Simulate delay for streaming
          }

          // Completion message
          await writer.write(
            encoder.encode(
              `data: ${JSON.stringify({ statusCode: 201, message: "All migrations completed" })}\n\n`,
            ),
          );
          await writer.close();
        } catch (error) {
          const statusCode =
            error instanceof Error && "status" in error
              ? (error as { status: number }).status
              : 500;
          const message =
            error instanceof Error ? error.message : "Internal Server Error";

          await writer.write(
            encoder.encode(
              `data: ${JSON.stringify({ statusCode, message })}\n\n`,
            ),
          );
          await writer.close();
        }
      })();

      return response;
    } catch (error) {
      return handleError(error);
    }
  };

  collectionTaxonomyUpdate = async (
    collectionId: string,
    craftCollectionFileName: string,
    craftTaxonomyFileName: string[],
    req: NextRequest,
  ) => {
    try {
      const collectionEntries: IEntries[] =
        await this.craftToSanityService.fetchCraftToSanityForEntriesFile(
          craftCollectionFileName,
          req,
        );
      let removedDraftCollectionId = collectionId;
      if (collectionId.split("drafts.").length > 0) {
        removedDraftCollectionId = collectionId.split("drafts.")[1];
      }
      const collectionEntry = collectionEntries.find(
        (entry) => entry.uid.toString() === removedDraftCollectionId,
      );

      if (collectionEntry) {
        for (const taxonomyFile of craftTaxonomyFileName) {
          // eslint-disable-next-line no-console
          console.log("processing for taxonomyFile");

          const collectionTaxonomy: ITaxonomy[] =
            await this.craftToSanityService.fetchCraftToSanityForEntriesFile(
              taxonomyFile,
              req,
            );

          return await this.craftToSanityService.collectionTaxonomyUpdate(
            collectionId,
            collectionEntry,
            collectionTaxonomy,
          );
        }
      } else {
        // eslint-disable-next-line no-console
        console.error(`Collection with ID ${collectionId} not found.`);
        return false;
      }
    } catch (error) {
      return handleError(error);
    }
  };

  updateCollection = async (
    collectionId: string,
    craftCollectionFileName: string,
    updateFields: IUpdateFields,
    req: NextRequest,
  ) => {
    try {
      const collectionEntries: IEntries[] =
        await this.craftToSanityService.fetchCraftToSanityForEntriesFile(
          craftCollectionFileName,
          req,
        );
      if (collectionEntries.length === 0) {
        throwNotFoundError(`File ${craftCollectionFileName} not found.`);
      }

      let removedDraftCollectionId = collectionId;
      if (collectionId.split("drafts.").length > 0) {
        removedDraftCollectionId = collectionId.split("drafts.")[1];
      }
      const collectionEntry = collectionEntries.find(
        (entry) => entry.uid.toString() === removedDraftCollectionId,
      );

      if (collectionEntry) {
        return await this.craftToSanityService.updateCollection(
          removedDraftCollectionId,
          collectionId,
          collectionEntry,
          updateFields,
        );
      } else {
        // eslint-disable-next-line no-console
        console.error(`Collection with ID ${collectionId} not found.`);
        return false;
      }
    } catch (error) {
      return handleError(error);
    }
  };

  updateCollectionRFP = async (
    craftCollectionFileName: string,
    req: NextRequest,
    collectionId?: string,
  ) => {
    try {
      const encoder = new TextEncoder();
      const stream = new TransformStream();
      const writer = stream.writable.getWriter();

      const response = new Response(stream.readable, {
        headers: {
          "Content-Type": "text/event-stream",
          "Cache-Control": "no-cache",
          Connection: "keep-alive",
        },
      });

      const sendEvent = async (data: object) => {
        await writer.write(encoder.encode(`data: ${JSON.stringify(data)}\n\n`));
      };

      const finalizeWithError = async (error: unknown) => {
        const message =
          error instanceof Error ? error.message : "Internal Server Error";
        const statusCode =
          error instanceof Error && "status" in error
            ? // eslint-disable-next-line @typescript-eslint/no-explicit-any
              (error as any).status
            : 500;
        await sendEvent({ statusCode, message });
        await writer.close();
      };

      (async () => {
        try {
          const entries =
            await this.craftToSanityService.fetchCraftToSanityForEntriesFile(
              craftCollectionFileName,
              req,
            );
          const caseStudyData = await this.craftToSanityService.getCaseStudy();

          if (!entries?.length) {
            throwNotFoundError(`file ${craftCollectionFileName} is not found`);
          }

          let count = 1;

          const processEntry = async (entry: IEntries, id: string) => {
            const migratedId =
              await this.craftToSanityService.updateCuratedPackage(
                entry,
                caseStudyData,
                id,
              );
            await sendEvent({
              statusCode: 201,
              message: `Document-${count++}: Migration completed for ID: ${migratedId}`,
              id: migratedId,
            });
          };

          if (collectionId) {
            const id = collectionId.replace("drafts.", "");
            const entry = entries.find(
              (e: { uid: string }) => e.uid.toString() === id,
            );

            if (!entry) {
              throwNotFoundError(
                `Collection with ID ${collectionId} not found.`,
              );
            }

            // eslint-disable-next-line no-console
            console.log("collectionId", collectionId);
            await processEntry(entry, collectionId);
            await new Promise((res) => setTimeout(res, 1000)); // Delay for stream sync
          } else {
            for (const entry of entries) {
              // eslint-disable-next-line no-console
              console.log("collectionId", `drafts.${entry.uid}`);
              await processEntry(entry, `drafts.${entry.uid}`);
            }
          }
          await sendEvent({
            statusCode: 201,
            message: "All migrations completed",
          });
          await writer.close();
        } catch (error) {
          await finalizeWithError(error);
        }
      })();

      return response;
    } catch (error) {
      return handleError(error);
    }
  };
}
