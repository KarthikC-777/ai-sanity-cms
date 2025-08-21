import { Box, Button, Flex, Stack } from "@sanity/ui";
import { uuid } from "@sanity/uuid";
import { SanityDocument } from "next-sanity";
import { useEffect, useMemo, useState } from "react";
import { Collection, Container } from "../../../sanity.types";
import { PromptVariantsMultiSelector } from "../components/prompt-variant-multiselect.component";
import { SpinnerComponent } from "../components/spinner.component";
import {
  SANITY_INTENT_REFERENCE_ID_CONSTANT,
  SANITY_TONE_REFERENCE_ID_CONSTANT,
} from "../constants";
import {
  AnalysisDataInterface,
  PromptInterface,
  VariantInterface,
} from "../interfaces/ai-ml.interface";
import { client } from "../lib/client";
import { fetchContainer } from "../util/notebook.util";
import PreviewPane from "./preview-panel";

interface PromptVariantReviewBoxProps extends SanityDocument {
  onComplete: () => void;
  onClose: () => void;
}

const PromptVariantReviewBox: React.FC<PromptVariantReviewBoxProps> = ({
  onComplete,
  onClose,
  ...props
}) => {
  const propsDocument: Collection = props?.draft;
  const [
    isPromptVariantContainerDialogOpen,
    setIsPromptVariantContainerDialogOpen,
  ] = useState(true);

  const [containerIndex, setContainerIndex] = useState(0);
  const analysis: AnalysisDataInterface = JSON.parse(
    props?.draft.analysis || "{}",
  );
  const [isLoading, setIsLoading] = useState(false);
  const [containerValue, setContainerValue] = useState<Container>();
  const [containerPrompts, setContainerPrompts] = useState<PromptInterface[]>();
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const [containerVariants, setContainerVariants] =
    useState<VariantInterface[]>();
  const [selectedPrompts, setSelectedPrompts] = useState<PromptInterface[]>();
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const [selectedVariants, setSelectedVariants] =
    useState<VariantInterface[]>();
  const [containerLength, setContainerLength] = useState(0);
  const [
    availableFilteredPromptContainers,
    setAvailableFilteredPromptContainers,
  ] = useState<string[]>([]);
  const [
    availableFilteredVariantContainers,
    setAvailableFilteredVariantContainers,
  ] = useState<string[]>([]);
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const [isVariantMultiselectRequired, setIsVariantMultiselectRequired] =
    useState<boolean>(false);

  // 1: Prompts container Ids
  // 2: Variants container Ids
  // 3: available Filter prompt Container ,available Filter variant Container
  // 4: Keep one variable to show the  multiselect is required for the variant
  // 5: Assumption is that Prompt for every Container and Variants is for only Headline and ContentBlock

  const { filteredPromptContainers, filteredVariantContainers, length } =
    useMemo(() => {
      const containers = propsDocument.content ?? [];
      const propContainersKey = containers.map((container) => container._ref);
      if (containers.length > 0 && analysis?.prompts) {
        const promptContainersKey = Object.keys(analysis.prompts);
        const filteredPromptContainers = propContainersKey.filter(
          (containerId) => promptContainersKey.includes(containerId),
        );
        let filteredVariantContainers: string[] = [];

        if (analysis?.variants) {
          const variantContainersKey = Object.keys(analysis.variants);
          filteredVariantContainers = propContainersKey.filter((containerId) =>
            variantContainersKey.includes(containerId),
          );
        }

        return {
          containers,
          filteredPromptContainers: filteredPromptContainers,
          filteredVariantContainers,
          length: filteredPromptContainers.length,
        };
      }

      return {
        containers,
        filteredPromptContainers: [],
        filteredVariantContainers: [],
        length: 0,
      };
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

  useEffect(() => {
    setContainerLength(length);
    setIsLoading(true);
    setAvailableFilteredPromptContainers(filteredPromptContainers);
    setAvailableFilteredVariantContainers(filteredVariantContainers);
    setIsLoading(false);
  }, [filteredPromptContainers, filteredVariantContainers, length]);

  useEffect(() => {
    const fetchData = async () => {
      await handleContainerPromptVariantSettingUpLogic();
    };
    fetchData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [containerIndex, availableFilteredPromptContainers]);

  const handleContainerPromptVariantSettingUpLogic = async () => {
    if (
      !propsDocument.content ||
      availableFilteredPromptContainers.length === 0
    )
      return;

    const containerId = availableFilteredPromptContainers[containerIndex];
    setIsLoading(true);

    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const [prompts, isVariantContainer] = await Promise.all([
      fetchPromptsForContainer(containerId, analysis),
      Promise.resolve(availableFilteredVariantContainers.includes(containerId)),
    ]);

    setContainerPrompts(prompts);

    //  TODO: UNCOMMENT THIS WHEN VARIANT MULTISELECT IS READY
    // if (isVariantContainer) {
    //   const variants = await fetchVariantsForContainer(containerId, analysis);
    //   setIsVariantMultiselectRequired(variants.length > 0);
    //   if (variants.length > 0) setContainerVariants(variants);
    // } else {
    //   setIsVariantMultiselectRequired(false);
    // }

    await handlePreview(containerId);
  };

  const handlePreview = async (referenceId: string) => {
    if (referenceId) {
      setIsLoading(true);
      const container: Container = await fetchContainer(referenceId);
      setContainerValue(container);
      setIsLoading(false);
      return container;
    }
  };
  const savePromptVariant = async () => {
    const newPromptItem = [];
    // TODO: Add  this code for variants
    // const newVariants = [];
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

    // TODO: Correct this code for variants
    // if (selectedVariants?.length && containerValue?.medium?._ref) {
    // TODO: FIX this for content  block
    //   const isBlock =
    //     containerValue.medium._ref ===
    //     SANITY_CONSTANTS_ID.DEVELOP.CONTENT_BLOCK;
    //   const isHeadline =
    //     containerValue.medium._ref === SANITY_CONSTANTS_ID.DEVELOP.HEADLINE;

    //   for (const variant of selectedVariants) {
    //     newVariants.push({
    //       _type: "contentVariant",
    //       _key: variant.id,
    //       intent: {
    //         _type: "reference",
    //         _ref: SANITY_INTENT_REFERENCE_ID_CONSTANT[
    //           variant.intent as keyof typeof SANITY_INTENT_REFERENCE_ID_CONSTANT
    //         ],
    //       },
    //       tone: {
    //         _type: "reference",
    //         _ref: SANITY_TONE_REFERENCE_ID_CONSTANT[
    //           variant.tone as keyof typeof SANITY_TONE_REFERENCE_ID_CONSTANT
    //         ],
    //       },
    //       header: isHeadline ? variant.text : undefined,
    //       // TODO: FIX this for block
    //       block: isBlock ? variant.text : undefined,
    //     });
    //   }
    // }

    if (containerValue?._id) {
      await client
        .patch(containerValue._id)
        .setIfMissing({ prompts: [] })
        .append("prompts", newPromptItem)
        .commit();

      // TODO: FIX this for variants
      // const isHeadline =
      //   containerValue?.medium?._ref === SANITY_CONSTANTS_ID.DEVELOP.HEADLINE;
      // const isBlock =
      //   containerValue?.medium?._ref ===
      //   SANITY_CONSTANTS_ID.DEVELOP.CONTENT_BLOCK;
      // const variantPath = isHeadline
      // ? "headline.variants"
      // : isBlock
      //   ? "block.variants"
      //   : undefined;
      // if (newVariants?.length > 0 && variantPath) {
      //   const parentPath = variantPath.split(".")[0];
      //   await client
      //     .patch(containerValue._id)
      //     .setIfMissing({ [parentPath]: { variants: [] } })
      //     .append(variantPath, newVariants)
      //     .commit()
      //     .catch((error) => {
      //       // eslint-disable-next-line no-console
      //       console.log(error);
      //     });
      // }
    }
  };

  const handleContainerNext = async () => {
    setIsLoading(true);
    setContainerValue(undefined);
    setContainerIndex(containerIndex + 1);
    await savePromptVariant()
      .then(() => {
        setTimeout(() => {
          setSelectedPrompts(undefined);
          setSelectedVariants(undefined);
          setIsLoading(false);
        }, 1000);
      })
      .catch((error) => {
        // eslint-disable-next-line no-console
        console.log(error);
        setTimeout(() => {
          setIsLoading(false);
          setSelectedPrompts(undefined);
          setSelectedVariants(undefined);
        }, 1000);
      });
  };

  const handleContainerFinish = async () => {
    setIsLoading(true);
    setContainerValue(undefined);
    await savePromptVariant()
      .then(() => {
        setTimeout(() => {
          setIsPromptVariantContainerDialogOpen(false);
          setIsLoading(false);
        }, 1000);
        onComplete();
      })
      .catch((error) => {
        // eslint-disable-next-line no-console
        console.log(error);
        setTimeout(() => {
          setIsPromptVariantContainerDialogOpen(false);
          setIsLoading(false);
        }, 1000);
        onComplete();
      });
  };

  const handlePromptSelect = (
    prompts: (PromptInterface | VariantInterface)[] | undefined,
  ) => {
    setSelectedPrompts(prompts as PromptInterface[]);
  };

  //  TODO: UNCOMMENT THIS WHEN VARIANT MULTISELECT IS READY
  // const handleVariantSelect = (
  //   variants: (PromptInterface | VariantInterface)[] | undefined,
  // ) => {
  //   setSelectedVariants(variants as VariantInterface[]);
  // };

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
    <Box
      padding={4}
      style={{
        width: "100%",
        maxWidth: "1600px",
        margin: "0 auto",
        height: "90vh",
      }}
    >
      <Flex direction="row" gap={4} style={{ height: "100%" }}>
        <Box
          flex={1}
          style={{
            position: "sticky",
            top: "25px",
            maxHeight: "100%",
            overflow: "auto",
            minWidth: "250px",
            maxWidth: "350px",
          }}
        >
          {isLoading && !containerValue ? (
            <SpinnerComponent />
          ) : (
            containerValue && <PreviewPane containerValue={containerValue} />
          )}
        </Box>

        {/* Right side: Naming Controls or Required Fields - enlarged */}
        <Box flex={3} style={{ maxHeight: "100%", overflow: "auto" }}>
          <Stack space={4} padding={4}>
            <>
              {isLoading && !containerValue ? (
                <SpinnerComponent />
              ) : (
                !isLoading &&
                containerValue &&
                isPromptVariantContainerDialogOpen && (
                  <Stack space={4} padding={4}>
                    <Box>
                      Container Name:-<b> {containerValue.name}</b>
                    </Box>
                    <PromptVariantsMultiSelector
                      options={containerPrompts || []}
                      title="Select Prompts (Showing Intent-Tone Combinations)"
                      onSelect={handlePromptSelect}
                      value={selectedPrompts?.map((p) => p.id)}
                      onUpdate={handlePromptUpdate}
                    />

                    {/* TODO: UNCOMMENT THIS WHEN VARIANT MULTISELECT IS READY */}
                    {/* {isVariantMultiselectRequired && (
                      <PromptVariantsMultiSelector
                        options={containerVariants || []}
                        titleName="Select Variants"
                        onSelect={handleVariantSelect}
                        value={selectedVariants?.map((v) => v.id)}
                        onUpdate={handleVariantUpdate}
                      />
                    )} */}

                    <Flex justify="flex-end" gap={3}>
                      <Button
                        onClick={
                          containerIndex === containerLength - 1
                            ? handleContainerFinish
                            : handleContainerNext
                        }
                      >
                        {containerIndex === containerLength - 1
                          ? "Finish"
                          : "Next"}
                      </Button>
                      <Button onClick={onClose}>Cancel</Button>
                    </Flex>
                  </Stack>
                )
              )}
            </>
          </Stack>
        </Box>
      </Flex>
    </Box>
  );
};

export default PromptVariantReviewBox;

async function fetchPromptsForContainer(
  containerId: string,
  analysis: AnalysisDataInterface,
): Promise<PromptInterface[]> {
  const containerPrompts = analysis.prompts[containerId];

  if (!containerPrompts || !Array.isArray(containerPrompts)) {
    return [];
  }

  for (const promptOption of containerPrompts) {
    promptOption.id = uuid();
  }

  return containerPrompts;
}

// eslint-disable-next-line @typescript-eslint/no-unused-vars
async function fetchVariantsForContainer(
  containerId: string,
  analysis: AnalysisDataInterface,
): Promise<VariantInterface[]> {
  const containerVariants = analysis.variants[containerId];
  if (!containerVariants || !Array.isArray(containerVariants)) {
    return [];
  }

  for (const variantOption of analysis.variants[containerId])
    variantOption.id = uuid();
  return analysis.variants[containerId] || [];
}
