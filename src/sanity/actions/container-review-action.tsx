import { SanityDocument } from "next-sanity";
import { useEffect, useMemo, useState } from "react";
import { Collection, Container } from "../../../sanity.types";
import { SpinnerComponent } from "../components/spinner.component";
import {
  AnalysisDataInterface,
  PromptInterface,
  VariantInterface,
} from "../interfaces/ai-ml.interface";
import { updateDocumentName } from "../util/content.util";
import { fetchContainer } from "../util/notebook.util";
import { ReferencePayload } from "./atomize-dialog";
import NameDialog from "./naming-dialog-box";
import { Heading, Stack, Text } from "@sanity/ui";
import ProgressComponent from "@sanity/components/progress-component";
import { uuid } from "@sanity/uuid";
import {
  SANITY_INTENT_REFERENCE_ID_CONSTANT,
  SANITY_TONE_REFERENCE_ID_CONSTANT,
} from "@/sanity/constants";
import { client } from "@/sanity/lib/client";

const ContainerReview = ({
  onComplete,
  onClose,
  requiredFieldErrors,
  currentSchemaType,
  ...props
}: SanityDocument & {
  onComplete: () => void;
  onClose: () => void;
  requiredFieldErrors: Record<string, Record<string, string>>;
  currentSchemaType: Record<string, string>;
}) => {
  const propsDocument: Collection = props?.draft;
  const [isTaxonomyContainerDialogOpen, setTaxonomyContainerDialogOpen] =
    useState(true);
  const [taxonomyIndex, setTaxonomyIndex] = useState(0);
  const analysis: AnalysisDataInterface = JSON.parse(
    props?.draft.analysis || "{}",
  );
  const [isLoading, setIsLoading] = useState(false);
  const [containerValue, setContainerValue] = useState<Container>();
  const [taxonomyLength, setTaxonomyLength] = useState(0);
  const [availableFilteredContainers, setAvailableFilteredContainers] =
    useState<string[]>([]);
  const [containerPrompts, setContainerPrompts] = useState<PromptInterface[]>(
    [],
  );
  const [selectedPrompts, setSelectedPrompts] = useState<PromptInterface[]>();

  const { filteredContainers, length } = useMemo(() => {
    const containers = propsDocument.content ?? [];

    if (containers.length > 0 && analysis?.prompts) {
      const filterKey = containers.map((container) => container._ref);

      return {
        containers,
        filteredContainers: filterKey,
        length: filterKey.length,
      };
    }

    return {
      containers,
      filteredContainers: [],
      length: 0,
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    setTaxonomyLength(length);
    setIsLoading(true);
    setAvailableFilteredContainers(filteredContainers);
    setIsLoading(false);
  }, [filteredContainers, length]);

  useEffect(() => {
    const fetchData = async () => {
      await handleContainerTaxonomySettingUpLogic();
    };
    fetchData();
    if (containerValue) {
      setContainerValue(containerValue);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [taxonomyIndex]);

  useEffect(() => {
    if (isLoading) {
      setIsLoading(true);
    }

    if (isTaxonomyContainerDialogOpen) {
      setTaxonomyContainerDialogOpen(true);
    }
  }, [isLoading, isTaxonomyContainerDialogOpen]);

  const handlePreview = async (referenceId: string) => {
    if (referenceId) {
      setIsLoading(true);
      const container: Container = await fetchContainer(referenceId);

      setContainerValue(container);
      setIsLoading(false);
      return container;
    }
  };

  const handleContainerTaxonomySettingUpLogic = async () => {
    if (propsDocument.content) {
      const containerId = filteredContainers[taxonomyIndex];
      setIsLoading(true);
      const [prompts] = await Promise.all([
        fetchPromptsForContainer(containerId, analysis),
        Promise.resolve(filteredContainers.includes(containerId)),
      ]);
      setContainerPrompts(prompts);
      await handlePreview(containerId);
    }
  };
  const savePrompts = async () => {
    const newPromptItem = [];
    if (selectedPrompts) {
      for (const prompt of selectedPrompts) {
        const promptItem = {
          _key: prompt.id,
          _type: "prompt",
          message: prompt.prompt_long_text,
          prompt: prompt.prompt_query,
          short: prompt.prompt_short_text,
          type: "generator",
          ...(SANITY_INTENT_REFERENCE_ID_CONSTANT[
            prompt.intent as keyof typeof SANITY_INTENT_REFERENCE_ID_CONSTANT
          ] && {
            intent: {
              _ref: SANITY_INTENT_REFERENCE_ID_CONSTANT[
                prompt.intent as keyof typeof SANITY_INTENT_REFERENCE_ID_CONSTANT
              ],
              _type: "reference",
            },
          }),
          ...(SANITY_TONE_REFERENCE_ID_CONSTANT[
            prompt.tone as keyof typeof SANITY_TONE_REFERENCE_ID_CONSTANT
          ] && {
            tone: {
              _ref: SANITY_TONE_REFERENCE_ID_CONSTANT[
                prompt.tone as keyof typeof SANITY_TONE_REFERENCE_ID_CONSTANT
              ],
              _type: "reference",
            },
          }),
        };

        newPromptItem.push(promptItem);
      }
    }

    if (containerValue?._id) {
      await client
        .patch(containerValue._id)
        .setIfMissing({ prompts: [] })
        .append("prompts", newPromptItem)
        .commit();
    }
  };

  const handleContainerNextTaxonomy = async (
    taxonomyUpdate: ReferencePayload,
  ) => {
    setIsLoading(true);

    if (!propsDocument.content) {
      setIsLoading(false);
      return;
    }

    try {
      const referenceId = availableFilteredContainers[taxonomyIndex];

      const next = await updateDocumentName(
        referenceId,
        taxonomyUpdate[referenceId],
      );
      if (!next) {
        // eslint-disable-next-line no-console
        console.log("Failed to update taxonomy for the container", referenceId);
      }
    } finally {
      setIsLoading(true);
    }
    await savePrompts()
      .then(() => {
        setTimeout(() => {
          setSelectedPrompts(undefined);
          setIsLoading(false);
          setTaxonomyIndex(taxonomyIndex + 1);
          setContainerValue(undefined);
        }, 1000);
      })
      .catch((error) => {
        // eslint-disable-next-line no-console
        console.log(error);
        setTimeout(() => {
          setIsLoading(false);
          setSelectedPrompts(undefined);
          setTaxonomyIndex(taxonomyIndex + 1);
          setContainerValue(undefined);
        }, 1000);
      });
  };
  const handleContainerFinishTaxonomy = async (
    taxonomyUpdate: ReferencePayload,
  ) => {
    setIsLoading(true);
    setContainerValue(undefined);
    try {
      const referenceId = availableFilteredContainers[taxonomyIndex];

      const finish = await updateDocumentName(
        referenceId,
        taxonomyUpdate[referenceId],
      );
      setTaxonomyIndex(taxonomyIndex + 1);
      if (!finish) {
        // eslint-disable-next-line no-console
        console.log("Failed to update taxonomy for the container", referenceId);
      }
    } finally {
      setIsLoading(true);
    }
    await savePrompts()
      .then(() => {
        setTimeout(() => {
          setIsLoading(false);
        }, 1000);
        onComplete();
        setTaxonomyContainerDialogOpen(false);
      })
      .catch((error) => {
        // eslint-disable-next-line no-console
        console.log(error);
        setTimeout(() => {
          setIsLoading(false);
        }, 1000);
        onComplete();
        setTaxonomyContainerDialogOpen(false);
      });
  };
  const handlePromptSelect = (
    prompts: (PromptInterface | VariantInterface)[] | undefined,
  ) => {
    setSelectedPrompts(prompts as PromptInterface[]);
  };

  const handlePromptUpdate = (
    updatedPrompt: PromptInterface | VariantInterface,
  ) => {
    if (selectedPrompts) {
      const updatedPrompts = selectedPrompts.map((prompt) =>
        prompt.id === updatedPrompt.id
          ? (updatedPrompt as PromptInterface)
          : prompt,
      );
      setSelectedPrompts(updatedPrompts);
    }
  };

  return (
    <Stack space={4}>
      <Stack space={4}>
        <Heading as="h1">Atomic Content Review</Heading>
        <Text muted>
          This step will review the individual atoms of this content collection.
          Make sure all of the required fields are completed and select any
          taxonomies that should be attributed to the individual pieces of
          content.
        </Text>
        <ProgressComponent
          completedItems={taxonomyIndex + 1}
          totalItems={availableFilteredContainers.length}
        />
      </Stack>
      {isLoading && !containerValue ? (
        <SpinnerComponent />
      ) : (
        !isLoading &&
        containerValue &&
        isTaxonomyContainerDialogOpen && (
          <NameDialog
            onClose={() => {
              setTaxonomyContainerDialogOpen(false);
              onClose();
            }}
            currentIndex={taxonomyIndex}
            totalItems={taxonomyLength}
            containerValue={containerValue}
            referenceId={availableFilteredContainers[taxonomyIndex] ?? ""}
            onNext={handleContainerNextTaxonomy}
            onFinish={handleContainerFinishTaxonomy}
            value={{
              [availableFilteredContainers[taxonomyIndex] ?? ""]:
                containerValue?.name || "",
            }}
            containerType={
              currentSchemaType[
                availableFilteredContainers[taxonomyIndex] ?? ""
              ]
            }
            schemaType={currentSchemaType}
            validationErrors={requiredFieldErrors}
            isDisabled={true}
            containerPrompts={containerPrompts}
            selectedPrompts={selectedPrompts}
            handlePromptSelect={handlePromptSelect}
            handlePromptUpdate={handlePromptUpdate}
          />
        )
      )}
    </Stack>
  );
};
export default ContainerReview;

async function fetchPromptsForContainer(
  containerId: string,
  analysis: AnalysisDataInterface,
): Promise<PromptInterface[]> {
  const containerPrompts = analysis.prompts && analysis?.prompts[containerId];

  if (!containerPrompts || !Array.isArray(containerPrompts)) {
    return [];
  }

  for (const promptOption of containerPrompts) {
    promptOption.id = uuid();
  }

  return containerPrompts;
}
