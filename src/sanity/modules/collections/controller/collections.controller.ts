import {
  deleteAllCollectionByPath,
  fetchAllCollections,
  fetchCollectionByCollectionId,
} from "@sanity/api/modules/collections/services/collections.service";
import { handleError, throwValidationError } from "@sanity/utils/error-handler";
import { NextResponse } from "next/server";
import { SANITY_PATH_ID_CONSTANTS } from "../../../constants";

export const getAllCollections = async () => {
  try {
    const collections = await fetchAllCollections();

    if (!collections) {
      return NextResponse.json(
        {
          statusCode: 404,
          message: "No collections found",
          result: collections,
        },
        { status: 404 },
      );
    }

    return NextResponse.json(
      {
        statusCode: 200,
        total: collections.length,
        message: "collection result",
        result: collections,
      },
      { status: 200 },
    );
  } catch (error) {
    return handleError(error);
  }
};

export const getCollectionByCollectionId = async (collectionId: string) => {
  try {
    if (typeof collectionId !== "string") {
      return NextResponse.json(
        {
          statusCode: 400,
          message: "Invalid types for collectionId, should be string",
        },
        { status: 400 },
      );
    }

    const collection = await fetchCollectionByCollectionId(collectionId);

    if (collection.length === 0) {
      return NextResponse.json(
        {
          statusCode: 404,
          message: "Collection not found for the collection id",
        },
        { status: 404 },
      );
    }

    return NextResponse.json({
      statusCode: 200,
      total: collection.length,
      message: "collection result for collection id",
      result: collection,
    });
  } catch (error) {
    return handleError(error);
  }
};

export const deleteCollections = async (pathRef: string) => {
  try {
    type PathRef =
      (typeof SANITY_PATH_ID_CONSTANTS)[keyof typeof SANITY_PATH_ID_CONSTANTS];
    if (!Object.values(SANITY_PATH_ID_CONSTANTS).includes(pathRef as PathRef)) {
      throwValidationError(
        "Invalid pathRef value. It must match one of the predefined constants.",
      );
    }
    const response = await deleteAllCollectionByPath(pathRef);
    if (!response) {
      return NextResponse.json(
        {
          statusCode: 404,
          message: "No Collection found for this Path.",
        },
        { status: 404 },
      );
    }
    return NextResponse.json(
      {
        statusCode: 200,
        message: "collection deleted successfully.",
      },
      { status: 200 },
    );
  } catch (error) {
    return handleError(error);
  }
};
