import AnalysisOverview from "@/sanity/actions/analysis-overview";
import ApplyTaxonomiesOverview from "@/sanity/actions/apply-taxonomies-overview";
import CollectionReviewAction from "@/sanity/actions/collection-review-action";
import { generateSEOData } from "@/sanity/actions/seo";
import { PathingData, SEOData } from "@/sanity/interfaces/seo-data.interface";
import { client } from "@/sanity/lib/client";
import {
  contentEmbedUpdate,
  extractReferences,
  fetchReferenceTitles,
} from "@/sanity/util/content.util";
import { validateSEOFields } from "@/sanity/validations/validation";
import { ThListIcon } from "@sanity/icons";
import { uuid } from "@sanity/uuid";
import { SanityDocument } from "next-sanity";
import { useEffect, useState } from "react";
import { useDocumentOperation } from "sanity";
import { Collection } from "../../../sanity.types";
import EmbeddingDialog from "../components/embedding-dialog-component";
import { SpinnerComponent } from "../components/spinner.component";
import {
  DIALOG_DISPLAY_DELAY_CONST,
  SANITY_PATH_ID_CONSTANTS,
} from "../constants";
import { AiMlApi } from "../util/ai-ml.utils";
import {
  getDocumentStatus,
  hasContentChanged,
  statusLabels,
} from "../util/collection-util";
import AtomizeBox from "./atomize-dialog";
import ContainerReview from "./container-review-action";
import { generatePathingData } from "./pathing";
import PromptVariantReviewBox from "./prompt-variant";
import SEOReview from "./seo-review";
import PathingDialog from "./set-pathing";

function ReviewAction(props: SanityDocument) {
  const { patch, publish } = useDocumentOperation(props.id, props.type);
  const [isPublishing, setIsPublishing] = useState(false);
  const [isReviewDialogOpen, setReviewDialogOpen] = useState(false);
  const [isPathingDialogOpen, setPathingDialogOpen] = useState(false);
  const [seoValues, setSeoValues] = useState<SEOData>(
    props.draft?.seo || {
      metaTitle: "",
      metaDescription: "",
      openGraph: {
        title: "",
        description: "",
      },
    },
  );
  const [pathingValues, setPathingValues] = useState<PathingData>({
    pathingItems: props.draft?.pathingItems || [
      {
        _key: uuid(),
        header: "",
        subHeader: "",
      },
    ],
  });

  const [currentSchemaType, setCurrentSchemaType] = useState<{
    [id: string]: string;
  }>({});
  const [requiredFieldErrors, setRequiredFieldErrors] = useState<{
    [key: string]: { [key: string]: string };
  }>({});
  const [isCollectionDialogOpen, setCollectionDialogOpen] = useState(false);
  const [isTaxonomyDialogOpen, setTaxonomyDialogOpen] = useState(false);
  const [isPromptDialogOpen, setPromptDialogOpen] = useState(false);
  const [isAtomizeDialogOpen, setAtomizeDialogOpen] = useState(false);
  const [isConfirmationDialogOpen, setConfirmationDialogOpen] = useState(false);
  const [isAnalyzedAlertOpen, setAnalyzedAlertOpen] = useState(false);
  const [isApplyDialogOpen, setApplyDialogOpen] = useState(false);
  const [isEmbeddingAlertOpen, setEmbeddingAlertOpen] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const status = getDocumentStatus(props);

  const propDocument: Collection = props?.draft;

  const aiMlApi = new AiMlApi();
  useEffect(() => {
    if (isPublishing && !props.draft) {
      setIsPublishing(false);
    }
  }, [isPublishing, props.draft]);

  useEffect(() => {
    if (isPublishing) {
      setIsPublishing(true);
    }
    if (isReviewDialogOpen) {
      setReviewDialogOpen(true);
    }

    if (isPathingDialogOpen) {
      setPathingDialogOpen(true);
    }
    if (isAtomizeDialogOpen) {
      setAtomizeDialogOpen(true);
    }
    if (isCollectionDialogOpen) {
      setCollectionDialogOpen(true);
    }
    if (isTaxonomyDialogOpen) {
      setTaxonomyDialogOpen(true);
    }
    if (isConfirmationDialogOpen) {
      setConfirmationDialogOpen(true);
    }
    if (isAnalyzedAlertOpen) {
      setAnalyzedAlertOpen(true);
    }
    if (isEmbeddingAlertOpen) {
      setEmbeddingAlertOpen(true);
    }
    if (isProcessing) {
      setIsProcessing(true);
    }
  }, [
    isAnalyzedAlertOpen,
    isAtomizeDialogOpen,
    isConfirmationDialogOpen,
    isEmbeddingAlertOpen,
    isPathingDialogOpen,
    isProcessing,
    isPublishing,
    isReviewDialogOpen,
    isTaxonomyDialogOpen,
    isCollectionDialogOpen,
  ]);

  const handleDocumentEdit = async () => {
    const contentModified = hasContentChanged(propDocument, props.published);

    if (contentModified) {
      patch.execute([
        {
          set: {
            publish: false,
            analyzed: false,
            embeddings: false,
          },
          unset: ["approved"],
        },
      ]);
    } else {
      patch.execute([
        {
          set: {
            publish: false,
            embeddings: false,
          },
          unset: ["approved"],
        },
      ]);
    }
  };

  const handleTaxonomyApplication: () => void = async () => {
    await aiMlApi.applyTaxonomies(propDocument._id, 15).then((response) => {
      if (response) {
        const newJob = {
          jobId: response,
          timestamp: Math.floor(Date.now() / 1000),
          _key: uuid(),
        };
        patch.execute([
          {
            setIfMissing: { analysisJobsData: [] },
            insert: {
              after: "analysisJobsData[-1]",
              items: [newJob],
            },
            set: {
              analyzing: true,
            },
          },
        ]);
      }
    });
    setApplyDialogOpen(false);
  };

  const handleContainerValidation = async () => {
    if (!propDocument?.content) {
      return true;
    }

    const notebookErrors: {
      refId: string;
      message: string;
      schemaType: string;
      missingRequiredFields: {
        [id: string]: {
          [key: string]: string;
        };
      } | null;
    }[] = [];

    const refs = extractReferences(propDocument.content || []);
    const titles = await fetchReferenceTitles(refs);

    for (const ref of refs) {
      notebookErrors.push({
        refId: titles[ref]._id,
        message: `The ${titles[ref].schemaType} type in the content section is missing a title name. Please provide a name.`,
        schemaType: titles[ref].schemaType,
        // eslint-disable-next-line unicorn/no-null
        missingRequiredFields: titles[ref]?.missingRequiredFields || null,
      });
      if (titles[ref]?.missingRequiredFields) {
        setRequiredFieldErrors((prevErrors) => ({
          ...prevErrors,
          ...titles[ref].missingRequiredFields,
        }));
      }
    }

    if (notebookErrors.length > 0) {
      // eslint-disable-next-line unicorn/no-array-reduce
      const initialSchemaType = notebookErrors.reduce(
        (acc, error) => {
          acc[error.refId] = error.schemaType;
          return acc;
        },
        {} as { [key: string]: string },
      );
      setCurrentSchemaType(initialSchemaType);
    }

    setTaxonomyDialogOpen(true);

    return true;
  };

  const handleMetadataValidation = async () => {
    if (!propDocument?.content) {
      return true;
    }

    if (propDocument.review === true) {
      const seoErrors = validateSEOFields(props.draft);

      if (seoErrors.length > 0) {
        setReviewDialogOpen(true);
      }

      if (seoErrors.length === 0 && !props.draft?.pathingItems) {
        setPathingDialogOpen(true);
      }

      return seoErrors.length === 0;
    }
  };

  const handlePushMetadata = () => {
    const seoData = generateSEOData(props.draft);
    setSeoValues(seoData);
  };

  const handlePushPathingMetadata = () => {
    const pathingData = generatePathingData(props.draft);
    setPathingValues(pathingData);
  };

  const handleSaveReview = async () => {
    const seoValuesCopy = { ...seoValues };

    // Check if containerId exists at the top level or nested
    if (
      seoValuesCopy.openGraph.photo &&
      seoValuesCopy.openGraph.photo.containerId
    ) {
      seoValuesCopy.openGraph.photo = {
        ...seoValuesCopy.openGraph.photo,
        _ref: seoValuesCopy.openGraph.photo.containerId,
        containerId: undefined,
        containerName: undefined,
      };
    }
    const draft = props?.draft as Collection;
    const taxonomies = [
      draft?.industries,
      draft?.services,
      draft?.capabilities,
      draft?.deliverables,
      draft?.companies,
      draft?.awards,
    ];
    const tags = [];
    for (const taxonomy of taxonomies) {
      if (taxonomy && taxonomy.length > 0) {
        for (const tag of taxonomy) {
          tags.push(tag._ref);
        }
      }
    }
    const keywords = await client.fetch(
      `*[_id in [${tags.map((r) => "'" + r + "'").join(",")}]]{name}`,
    );
    seoValuesCopy.seoKeywords = keywords.map(
      (key: { name: string }) => key.name,
    );
    patch.execute([{ set: { seo: seoValuesCopy } }]);
    setReviewDialogOpen(false);
    // Only open when No pathing Items are there for auto fill
    if (!props.draft?.pathingItems) {
      setPathingDialogOpen(true);
    }
  };
  const handleSavePathing = () => {
    const pathingValuesCopy = { ...pathingValues };
    // Check if containerId exists at the top level or nested
    if (
      pathingValuesCopy.pathingItems &&
      pathingValuesCopy.pathingItems[0] &&
      pathingValuesCopy.pathingItems[0].photo?.containerId
    ) {
      pathingValuesCopy.pathingItems[0] = {
        ...pathingValuesCopy.pathingItems[0],
        photo: {
          ...pathingValuesCopy.pathingItems[0].photo,
          _ref: pathingValuesCopy.pathingItems[0].photo.containerId,
          containerId: undefined,
          containerName: undefined,
        },
      };
    }

    patch.execute([
      {
        setIfMissing: { pathingItems: [] },
        insert: {
          after: "pathingItems[-1]",
          items: pathingValuesCopy.pathingItems,
        },
      },
    ]);
    setPathingDialogOpen(false);
  };

  // Only use this function if the matches the patch requirements
  const handleAnalyzedApi = async () => {
    await aiMlApi.analyzeCollection(propDocument._id, 15).then((response) => {
      if (response) {
        const newJob = {
          jobId: response,
          timestamp: Math.floor(Date.now() / 1000),
          _key: uuid(),
        };
        patch.execute([
          {
            setIfMissing: { analysisJobsData: [] },
            insert: {
              after: "analysisJobsData[-1]",
              items: [newJob],
            },
            set: {
              analyzing: true,
            },
          },
        ]);
      }
    });
    setAnalyzedAlertOpen(false);
  };

  const handleAtomizeComplete = (): void => {
    setAtomizeDialogOpen(false);
    const oldNotes = props.draft?.notes;
    patch.execute([
      {
        set: {
          workflow: true,
          oldNotes: oldNotes,
        },
        unset: ["notes"],
      },
    ]);
    props.onComplete();
    setIsPublishing(false);
  };

  const handleApprove = () => {
    patch.execute([
      {
        set: {
          approved: true,
          embed: false,
          containerEmbedded: true,
        },
      },
    ]);
    props.onComplete();
  };

  const handleCloseReviewDialog = () => {
    setReviewDialogOpen(false);
    if (isPublishing) {
      setIsPublishing(false);
    }
    props.onComplete();
  };

  const handleClosePathingDialog = () => {
    setPathingDialogOpen(false);
    if (isPublishing) {
      setIsPublishing(false);
    }
    props.onComplete();
  };

  const handleApplyTaxonomies = async () => {
    setApplyDialogOpen(true);
  };

  const handleTaxonomyReview = async () => {
    await handleContainerValidation();
  };

  const handleCollectionReview = async () => {
    setCollectionDialogOpen(true);
  };

  const handleCloseCollectionReview = async () => {
    setCollectionDialogOpen(false);
    props.onComplete();
  };

  const handleCloseTaxonomyDialog = () => {
    setTaxonomyDialogOpen(false);
    props.onComplete();
  };
  const handleClosePromptDialog = () => {
    setPromptDialogOpen(false);
    props.onComplete();
  };

  const handleCloseAtomizeDialog = () => {
    if (isPublishing) {
      setIsPublishing(false);
    }
    setAtomizeDialogOpen(false);
    props.onComplete();
  };

  const handleCompleteCollectionReview = async () => {
    setIsProcessing(true);
    patch.execute([
      {
        set: {
          workflow: true,
          analyzed: true,
          review: false,
        },
        unset: ["analysis"],
      },
    ]);
    setCollectionDialogOpen(false);
    setIsProcessing(false);
  };
  const handleCompleteTaxonomyReview = async () => {
    setIsProcessing(true);
    patch.execute([
      {
        unset: ["analysis"],
        set: {
          review: true,
        },
      },
    ]);
    setTaxonomyDialogOpen(false);
    setIsProcessing(false);
  };
  const handleCompletePromptReview = async () => {
    setIsProcessing(true);
    patch.execute([
      {
        unset: ["analysis"],
      },
    ]);
    setPromptDialogOpen(false);
  };

  const dialogConfigs = {
    atomize: {
      type: "dialog",
      header: "Atomize",
      onClose: handleCloseAtomizeDialog,
      content: <AtomizeBox {...props} onComplete={handleAtomizeComplete} />,
    },
    analysis: {
      type: "dialog",
      header: "Analysis Started",
      content: (
        <AnalysisOverview
          startAnalysis={handleAnalyzedApi}
          onClose={() => setAnalyzedAlertOpen(false)}
        />
      ),
    },
    embedding: {
      type: "dialog",
      header: "Embedding Started",
      onClose: () => {
        setEmbeddingAlertOpen(false);
        props.onComplete();
      },
      content: <EmbeddingDialog />,
    },
    review: {
      type: "dialog",
      header: "SEO Review",
      onClose: handleCloseReviewDialog,
      content: (
        <SEOReview
          open={isReviewDialogOpen}
          onClose={handleCloseReviewDialog}
          seoValues={seoValues}
          setSeoValues={setSeoValues}
          onPushMetadata={handlePushMetadata}
          onSaveReview={handleSaveReview}
          draft={props.draft}
        />
      ),
    },
    pathing: {
      type: "dialog",
      header: "Pathing",
      onClose: handleClosePathingDialog,
      content: (
        <PathingDialog
          open={isPathingDialogOpen}
          onClose={handleClosePathingDialog}
          pathingValues={pathingValues}
          setPathingValues={setPathingValues}
          onPushPathingMetadata={handlePushPathingMetadata}
          onSavePathing={handleSavePathing}
          draft={props.draft}
        />
      ),
    },
    taxonomy: {
      type: "dialog",
      header: "Taxonomy Review",
      onClose: handleCloseTaxonomyDialog,
      content: (
        <>
          {isProcessing && <SpinnerComponent />}
          <ContainerReview
            {...props}
            onComplete={handleCompleteTaxonomyReview}
            onClose={handleCloseTaxonomyDialog}
            requiredFieldErrors={requiredFieldErrors}
            currentSchemaType={currentSchemaType}
          />
        </>
      ),
    },
    applyTaxonomies: {
      type: "dialog",
      header: "Apply",
      content: (
        <>
          <ApplyTaxonomiesOverview
            confirmation={handleTaxonomyApplication}
            onClose={() => setApplyDialogOpen(false)}
          />
        </>
      ),
    },
    collection: {
      type: "dialog",
      header: "Collection Taxonomy Review",
      onClose: handleCloseCollectionReview,
      content: (
        <>
          {isProcessing && <SpinnerComponent />}
          <CollectionReviewAction
            {...props}
            onComplete={handleCompleteCollectionReview}
            onClose={handleCloseCollectionReview}
          />
        </>
      ),
    },
    promptVariant: {
      type: "dialog",
      header: "Prompt Variant Review",
      onClose: handleClosePromptDialog,
      content: (
        <>
          {isProcessing && <SpinnerComponent />}
          <PromptVariantReviewBox
            {...props}
            onComplete={handleCompletePromptReview}
            onClose={handleClosePromptDialog}
          />
        </>
      ),
    },
  };

  return {
    disabled:
      publish.disabled ||
      status === "embeddingInProgress" ||
      status === "analyzing" ||
      (status === "applyTaxonomies" && props?.draft.analyzing) ||
      (status === "workflow" && !props?.draft.notes && !props?.draft.content) ||
      (["approved"].includes(status) && props?.draft.publish),
    label: statusLabels(status),
    status: isPublishing ? "Processing..." : "Ready",
    icon: ThListIcon,
    onHandle: async () => {
      switch (status) {
        case "workflow": {
          setIsPublishing(true);
          setAtomizeDialogOpen(true);
          break;
        }

        case "atomized": {
          setIsPublishing(true);
          setAnalyzedAlertOpen(true);
          // await handleAnalyzedApi();
          break;
        }

        case "analyzing": {
          break;
        }

        case "analysisDone": {
          patch.execute([
            {
              set: {
                analyzing: false,
                embeddings: false,
                analysisFailure: false,
              },
            },
          ]);
          await handleCollectionReview();
          break;
        }
        case "applyTaxonomies": {
          await handleApplyTaxonomies();
          break;
        }

        case "collectionTagged": {
          await handleTaxonomyReview();
          break;
        }

        case "containersReviewed": {
          await handleMetadataValidation();
          break;
        }

        case "review": {
          setEmbeddingAlertOpen(true);
          patch.execute([
            {
              set: {
                analyzing: false,
                embed: true,
                embedFailure: false,
              },
            },
          ]);
          await aiMlApi.embedContent(propDocument._id).then((response) => {
            if (response) {
              const newJob = {
                jobId: response,
                timestamp: Math.floor(Date.now() / 1000),
                _key: uuid(),
              };
              patch.execute([
                {
                  setIfMissing: { embeddingJobsData: [] },
                  insert: {
                    after: "embeddingJobsData[-1]",
                    items: [newJob],
                  },
                  set: {
                    analyzed: true,
                  },
                  unset: ["analysis"],
                },
              ]);
            }
          });
          setTimeout(() => {
            setEmbeddingAlertOpen(false);
          }, DIALOG_DISPLAY_DELAY_CONST);
          break;
        }

        case "embeddingInProgress": {
          break;
        }

        case "embeddingDone": {
          handleApprove();
          break;
        }

        case "approved": {
          setIsPublishing(true);
          patch.execute([
            {
              set: {
                publish: true,
                readOnlyCollection: false,
                published: propDocument.published ?? new Date().toISOString(),
              },
            },
          ]);

          // External fields needs to updated to true if not RFP containers
          const checkRfpPath =
            propDocument.path?._ref !== SANITY_PATH_ID_CONSTANTS.RFP;

          contentEmbedUpdate(propDocument?.content, checkRfpPath).then(() => {
            publish.execute();
            setTimeout(() => {
              setIsPublishing(false);
            }, 1000);
          });

          break;
        }

        case "editedAfterPublish": {
          await handleDocumentEdit();
          break;
        }
      }
    },
    dialog: isAtomizeDialogOpen
      ? dialogConfigs.atomize
      : isAnalyzedAlertOpen
        ? dialogConfigs.analysis
        : isCollectionDialogOpen
          ? dialogConfigs.collection
          : isApplyDialogOpen
            ? dialogConfigs.applyTaxonomies
            : isTaxonomyDialogOpen
              ? dialogConfigs.taxonomy
              : isReviewDialogOpen
                ? dialogConfigs.review // Show SEO review first
                : isPathingDialogOpen // Then show pathing dialog
                  ? dialogConfigs.pathing
                  : isPromptDialogOpen
                    ? dialogConfigs.promptVariant
                    : isEmbeddingAlertOpen
                      ? dialogConfigs.embedding
                      : undefined,
  };
}

export default ReviewAction;
