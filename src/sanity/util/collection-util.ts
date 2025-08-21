import { validateSEOFields } from "@/sanity/validations/validation";
import { SanityDocument } from "next-sanity";
import { Collection } from "../../../sanity.types";
import { StatusType } from "../types";

/**
 * Determines the document status and returns corresponding status label
 * @param document - The Sanity document to evaluate
 * @returns Status label string
 */
export const getDocumentStatus = (
  document: SanityDocument,
): keyof StatusType => {
  const draft = document?.draft;

  const statusMap: Record<keyof StatusType, boolean> = {
    // Document has been edited after publishing and content has changed
    editedAfterPublish:
      !!document.published &&
      !!draft &&
      (!isDraftSameAsPublished(draft, document?.published) ||
        draft?.containerEmbedded === false ||
        document.published?.containerEmbedded === false) &&
      !(draft?.approved === false || draft?.embeddings === false) &&
      document.published?.publish === true &&
      draft?.publish === true,

    // Document is published when not in draft mode and has published status
    published: !draft && document.published,
    // Document is approved when review, analysis, embeddings are complete and approved
    approved:
      draft?.workflow &&
      draft?.analyzed &&
      !draft?.analysis &&
      draft?.embeddings &&
      draft?.approved,

    // Embedding is complete but pending approval
    embeddingDone:
      draft?.workflow &&
      draft?.analyzed &&
      !draft?.analysis &&
      draft?.embeddings,

    // Document is currently being embedded
    embeddingInProgress:
      draft?.workflow &&
      draft?.analyzed &&
      !draft?.analysis &&
      draft?.embed &&
      !draft?.embeddings,
    // Document needs review or has been edited without content changes
    review:
      draft?.workflow &&
      draft?.review &&
      draft?.content?.length > 0 &&
      draft?.analyzed &&
      validateSEOFields(draft).length === 0 &&
      draft?.pathingItems &&
      !draft?.analysis,

    containersReviewed:
      draft?.workflow &&
      draft?.review &&
      draft?.content?.length > 0 &&
      draft?.analyzed &&
      (validateSEOFields(draft).length > 0 || !draft?.pathingItems) &&
      !draft?.analysis,

    collectionTagged:
      draft?.workflow &&
      !draft?.review &&
      draft?.content?.length > 0 &&
      draft?.analyzed &&
      draft?.analysis,

    applyTaxonomies:
      draft?.workflow &&
      !draft?.review &&
      draft?.content?.length > 0 &&
      draft?.analyzed &&
      !draft?.analysis,

    // Document requires taxonomy updates
    analysisDone:
      draft?.workflow && !draft?.analyzed && draft?.analysis && !draft?.review,

    // Document is in analyzing state
    analyzing:
      draft?.workflow &&
      draft?.analyzing &&
      draft?.content?.length > 0 &&
      !draft?.analysis,

    atomized:
      (draft?.workflow || draft?.content?.length > 0) &&
      !draft?.analyzing &&
      !draft?.notes,

    // Document needs review or has been edited without content changes
    workflow: draft?.notes,
  };

  // Find the first matching status condition
  const currentStatus = Object.entries(statusMap).find(
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    ([_, condition]) => condition,
  )?.[0] as keyof StatusType | undefined;

  // Return corresponding status label or default to "review"
  return currentStatus ?? "workflow";
};

export const contentWorkflowStates: Record<string, string> = {
  editedAfterPublish: "Update Embeddings or Analyze Content",
  published: "Published",
  approved: "Publish",
  embeddingDone: "Approve",
  embeddingInProgress: "✨Embedding...",
  review: "Embed Content",
  containersReviewed: "Metadata Review",
  collectionTagged: "Atomic Review",
  applyTaxonomies: "✨Apply Taxonomies...",
  analysisDone: "Collection Review",
  analyzing: "✨Analyzing...",
  atomized: "Analyze Content",
  workflow: "Atomize Content",
};

export const contentWorkFlowOrder = {
  editedAfterPublish: 13,
  published: 12,
  approved: 11,
  embeddingDone: 10,
  embeddingInProgress: 9,
  review: 8,
  containersReviewed: 7,
  collectionTagged: 6,
  applyTaxonomies: 5,
  analysisDone: 4,
  analyzing: 3,
  atomized: 2,
  workflow: 1,
};

export const statusLabels = (key: keyof StatusType): string => {
  const statusMap: Record<string, string> = contentWorkflowStates;

  return statusMap[key as keyof typeof statusMap] || "Review";
};

export const hasContentChanged = (
  draft: Collection | null,
  published: Collection | null,
): boolean => {
  if (!draft?.content || !published?.content) return false;

  return JSON.stringify(draft.content) !== JSON.stringify(published.content);
};

export const isDraftSameAsPublished = (
  draft: Collection | null,
  published: Collection | null,
): boolean => {
  if (!draft?.content || !published?.content) return false;

  return JSON.stringify(draft) === JSON.stringify(published);
};
