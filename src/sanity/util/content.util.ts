/* eslint-disable no-console */
import { client } from "@/sanity/lib/client";
import { NOTEBOOK_CONTENT_QUERY } from "@/sanity/lib/queries";
import { ContainerItem } from "../actions/atomize-dialog";
import { CollectionPayloadInterface } from "../actions/collection-dialog-box";

export const fetchReferenceTitles = async (
  refs: string[],
): Promise<{
  [key: string]: {
    title: string;
    schemaType: string;
    _id: string;
    missingRequiredFields?: { [id: string]: { [key: string]: string } };
  };
}> => {
  const titles: {
    [key: string]: {
      title: string;
      schemaType: string;
      _id: string;
      missingRequiredFields?: { [id: string]: { [key: string]: string } };
    };
  } = {};

  const results = await client.fetch(NOTEBOOK_CONTENT_QUERY, { refs });

  for (const doc of results) {
    let schemaType = "content"; // Default schema type
    const missingRequiredFields: { [id: string]: { [key: string]: string } } =
      {};
    if ("list" in doc && doc.list !== null) schemaType = "list";
    else if ("photo" in doc && doc.photo !== null) {
      if (!doc.photo.alt) {
        missingRequiredFields[doc._id] = {
          ...missingRequiredFields[doc._id],
          ["alt"]: "Alt Text",
        };
      }
      schemaType = "photo";
    } else if ("block" in doc && doc.block !== null) schemaType = "block";
    else if ("headline" in doc && doc.headline !== null)
      schemaType = "headline";
    else if ("quote" in doc && doc.quote !== null) schemaType = "quote";
    else if ("metric" in doc && doc.metric !== null) {
      if (!doc.metric.value) {
        missingRequiredFields[doc._id] = {
          ...missingRequiredFields[doc._id],
          ["value"]: "Value",
        };
        schemaType = "metric";
      }
    } else if ("video" in doc && doc.video !== null) schemaType = "video";

    titles[doc._id] = {
      title: doc.name,
      _id: doc._id,
      schemaType,
      missingRequiredFields,
    };
  }

  return titles;
};

export const extractReferences = (
  content: { _key: string; _ref: string; _type: string }[],
): string[] => {
  const refs: { [key: string]: boolean } = {};

  for (const item of content) {
    if (item._type === "reference" && item._ref !== undefined) {
      refs[item._ref] = true; // Use the reference as a key to ensure uniqueness
    }
  }

  return Object.keys(refs); // Convert object keys to an array of unique references
};
export const fetchDocumentName = async (currentRefId: string) => {
  return client.fetch(`*[_id == "${currentRefId}"]`);
};

function deepMerge(
  target: Record<string, unknown>,
  source: Record<string, unknown>,
): Record<string, unknown> {
  const result = { ...target };

  for (const key of Object.keys(source)) {
    if (Array.isArray(source[key]) && Array.isArray(target[key])) {
      // Merge arrays by concatenating and removing duplicates based on _ref
      const existingRefs = new Set(
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        (target[key] as any[]).map((item) => item._ref),
      );
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const newItems = (source[key] as any[]).filter(
        (item) => !existingRefs.has(item._ref),
      );
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      result[key] = [...(target[key] as any[]), ...newItems];
    } else if (source[key] instanceof Object && key in target) {
      result[key] = deepMerge(
        target[key] as Record<string, unknown>,
        source[key] as Record<string, unknown>,
      );
    } else if (source[key] !== null && source[key] !== undefined) {
      result[key] = source[key];
    }
  }

  return result;
}

export const updateDocumentName = async (
  currentRefId: string,
  updateValue:
    | { [key: string]: string }
    | { [schemaType: string]: { [field: string]: unknown } }
    | ContainerItem,
): Promise<boolean> => {
  try {
    const documents = await fetchDocumentName(currentRefId);

    if (documents.length > 0) {
      const docToUpdate = documents[0];
      const mergedDoc = deepMerge(docToUpdate, updateValue);
      const response = await client
        .patch(docToUpdate._id)
        .set(mergedDoc)
        .commit();

      return !!response;
    } else {
      throw new Error("Document not found");
    }
  } catch (error) {
    console.log("Failed to update document:", error);
    return false;
  }
};
export const updateCollection = async (
  currentRefId: string,
  updateValue: CollectionPayloadInterface,
): Promise<boolean> => {
  try {
    const documents = await fetchDocumentName(currentRefId);

    if (documents.length > 0) {
      const docToUpdate = documents[0];
      const patch = client.patch("drafts." + docToUpdate._id);

      // Handle each reference array type
      if (updateValue.deliverables) {
        const existingDeliverables = new Set(
          (docToUpdate.deliverables || []).map(
            (item: { _ref: string }) => item._ref,
          ),
        );
        const newDeliverables = updateValue.deliverables.filter(
          (item) => !existingDeliverables.has(item._ref),
        );
        if (newDeliverables.length > 0) {
          patch.setIfMissing({ deliverables: [] });
          patch.insert("after", "deliverables[-1]", newDeliverables);
          await patch.commit();
        }
      }

      if (updateValue.services) {
        const existingServices = new Set(
          (docToUpdate.services || []).map(
            (item: { _ref: string }) => item._ref,
          ),
        );
        const newServices = updateValue.services.filter(
          (item) => !existingServices.has(item._ref),
        );
        if (newServices.length > 0) {
          patch.setIfMissing({ services: [] });
          patch.insert("after", "services[-1]", newServices);
          await patch.commit();
        }
      }

      if (updateValue.capabilities) {
        const existingCapabilities = new Set(
          (docToUpdate.capabilities || []).map(
            (item: { _ref: string }) => item._ref,
          ),
        );
        const newCapabilities = updateValue.capabilities.filter(
          (item) => !existingCapabilities.has(item._ref),
        );
        if (newCapabilities.length > 0) {
          patch.setIfMissing({ capabilities: [] });
          patch.insert("after", "capabilities[-1]", newCapabilities);
          await patch.commit();
        }
      }

      if (updateValue.companies) {
        const existingCompanies = new Set(
          (docToUpdate.companies || []).map(
            (item: { _ref: string }) => item._ref,
          ),
        );
        const newCompanies = updateValue.companies.filter(
          (item) => !existingCompanies.has(item._ref),
        );
        if (newCompanies.length > 0) {
          patch.setIfMissing({ companies: [] });
          patch.insert("after", "companies[-1]", newCompanies);
          await patch.commit();
        }
      }

      if (updateValue.industries) {
        const existingIndustries = new Set(
          (docToUpdate.industries || []).map(
            (item: { _ref: string }) => item._ref,
          ),
        );
        const newIndustries = updateValue.industries.filter(
          (item) => !existingIndustries.has(item._ref),
        );
        if (newIndustries.length > 0) {
          patch.setIfMissing({ industries: [] });
          patch.insert("after", "industries[-1]", newIndustries);
          await patch.commit();
        }
      }

      if (updateValue.awards) {
        const existingAwards = new Set(
          (docToUpdate.awards || []).map((item: { _ref: string }) => item._ref),
        );
        const newAwards = updateValue.awards.filter(
          (item) => !existingAwards.has(item._ref),
        );
        if (newAwards.length > 0) {
          patch.setIfMissing({ awards: [] });
          patch.insert("after", "awards[-1]", newAwards);
          await patch.commit();
        }
      }

      if (updateValue.tags) {
        const existingTags = new Set(
          (docToUpdate.tags || []).map((item: { _ref: string }) => item._ref),
        );
        const newTags = updateValue.tags.filter(
          (item) => !existingTags.has(item._ref),
        );
        if (newTags.length > 0) {
          patch.setIfMissing({ tags: [] });
          patch.insert("after", "tags[-1]", newTags);
          await patch.commit();
        }
      }

      return true;
    } else {
      throw new Error("Document not found");
    }
  } catch (error) {
    console.log("Failed to update document:", error);
    return false;
  }
};

export const contentEmbedUpdate = async (
  contentArray: { _ref: string }[] | undefined,
  externalValue: boolean,
) => {
  if (!contentArray) return true;

  if (contentArray?.length === 0) return true;

  for (const item of contentArray) {
    if (item._ref) {
      await client.patch(item._ref).set({ external: externalValue }).commit();
    }
  }

  return true;
};
