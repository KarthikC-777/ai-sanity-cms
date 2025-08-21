import { Box, Button, Flex, Stack } from "@sanity/ui";
import { uuid } from "@sanity/uuid";
import { SanityDocument } from "next-sanity";
import { useEffect, useState } from "react";
import { Container } from "../../../sanity.types";
import PreviewPane from "../actions/preview-panel";
import {
  SANITY_CONSTANTS_ID,
  SANITY_INTENT_REFERENCE_ID_CONSTANT,
  SANITY_TONE_REFERENCE_ID_CONSTANT,
} from "../constants";
import {
  PromptInterface,
  PromptJsonInterface,
  VariantInterface,
  VariantsJsonInterface,
} from "../interfaces/ai-ml.interface";
import { client } from "../lib/client";
import { PromptVariantsMultiSelector } from "./prompt-variant-multiselect.component";
import { SpinnerComponent } from "./spinner.component";

interface PromptVariantReviewBoxProps extends SanityDocument {
  onComplete: () => void;
  onClose: () => void;
}

const ContainerPromptVariantReviewBox: React.FC<
  PromptVariantReviewBoxProps
> = ({ onComplete, onClose, ...props }) => {
  let propsDocument: Container | null = props?.draft;
  if (!propsDocument) {
    propsDocument = props?.published as Container;
  }

  const [
    isPromptVariantContainerDialogOpen,
    setIsPromptVariantContainerDialogOpen,
  ] = useState(true);

  const [containerPrompts, setContainerPrompts] = useState<PromptInterface[]>(
    [],
  );
  const [containerVariants, setContainerVariants] = useState<
    VariantInterface[]
  >([]);

  useEffect(() => {
    if (!propsDocument?.promptsJson) return;

    const prompts = normalizePrompt(propsDocument.promptsJson);

    if (!propsDocument?.variantsJson) return;

    const variants = normalizeVariant(propsDocument.variantsJson);

    setContainerPrompts(prompts);
    setContainerVariants(variants);
  }, [propsDocument]);

  const [isVariantMultiselectRequired, setIsVariantMultiselectRequired] =
    useState<boolean>(false);
  const [selectedPrompts, setSelectedPrompts] = useState<
    PromptInterface[] | undefined
  >([]);
  const [selectedVariants, setSelectedVariants] = useState<
    VariantInterface[] | undefined
  >([]);

  const handlePromptSelect = (
    prompts: (PromptInterface | VariantInterface)[] | undefined,
  ) => {
    setSelectedPrompts((prompts as PromptInterface[]) || []);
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

  const handleVariantUpdate = (
    updatedPrompt: PromptInterface | VariantInterface,
  ) => {
    if (selectedVariants) {
      const updatedVariants = selectedVariants.map((prompt) =>
        prompt.id === updatedPrompt.id
          ? (updatedPrompt as VariantInterface)
          : prompt,
      );
      setSelectedVariants(updatedVariants);
    }
  };

  const handleVariantSelect = (
    variants: (PromptInterface | VariantInterface)[] | undefined,
  ) => {
    setSelectedVariants((variants as VariantInterface[]) || []);
  };

  //   On clicking next , it will finish the selection of prompts and will be going to variants
  const handleContainerNext = async () => {
    await savePromptVariant()
      .then(() => {
        setTimeout(() => {
          setIsVariantMultiselectRequired(true);
        }, 1000);
      })
      .catch((error) => {
        // eslint-disable-next-line no-console
        console.log(error);
        setTimeout(() => {
          setSelectedPrompts(undefined);
          setSelectedVariants(undefined);
        }, 1000);
      });
  };

  const updatePromptsOnDocument = async (newPrompt: unknown[]) => {
    await client
      .patch(propsDocument._id)
      .setIfMissing({ prompts: [] })
      .append("prompts", newPrompt)
      .commit();
  };

  const updateVariantsOnDocument = async (newVariants: unknown[]) => {
    const isHeadline =
      propsDocument?.medium?._ref === SANITY_CONSTANTS_ID.DEVELOP.HEADLINE;
    const isBlock =
      propsDocument?.medium?._ref === SANITY_CONSTANTS_ID.DEVELOP.CONTENT_BLOCK;

    const isList =
      propsDocument?.medium?._ref === SANITY_CONSTANTS_ID.DEVELOP.LIST;

    const variantPath = isHeadline
      ? "headline.variants"
      : isBlock
        ? "block.variants"
        : isList
          ? "list.variants"
          : undefined;
    if (newVariants?.length > 0 && variantPath) {
      const parentPath = variantPath.split(".")[0];

      await client
        .patch(propsDocument._id)
        .setIfMissing({ [parentPath]: {} })
        .setIfMissing({ [variantPath]: [] })
        .append(variantPath, newVariants)
        .commit()
        .catch((error) => {
          // eslint-disable-next-line no-console
          console.log(error);
        });
    }
  };

  const handleContainerFinish = async () => {
    const result = await savePromptVariant();
    try {
      setTimeout(() => {
        if (result.newPromptItem?.length > 0)
          updatePromptsOnDocument(result.newPromptItem);
        if (result.newVariants?.length > 0)
          updateVariantsOnDocument(result.newVariants);
        setSelectedPrompts(undefined);
        setSelectedVariants(undefined);
        setIsVariantMultiselectRequired(false);
        setIsPromptVariantContainerDialogOpen(false);
        onComplete();
      }, 1000);
    } catch (error) {
      // eslint-disable-next-line no-console
      console.log(error);
      setTimeout(() => {
        setSelectedPrompts(undefined);
        setSelectedVariants(undefined);
      }, 1000);
      onComplete();
    }
  };

  const savePromptVariant = async () => {
    const newPromptItem = [];
    const newVariants = [];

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

    if (selectedVariants?.length && propsDocument?.medium?._ref) {
      const isBlock =
        propsDocument.medium._ref === SANITY_CONSTANTS_ID.DEVELOP.CONTENT_BLOCK;
      const isHeadline =
        propsDocument.medium._ref === SANITY_CONSTANTS_ID.DEVELOP.HEADLINE;
      const isList =
        propsDocument.medium._ref === SANITY_CONSTANTS_ID.DEVELOP.LIST;

      let blockContent;
      for (const variant of selectedVariants) {
        if (isBlock || isList) {
          blockContent = [
            {
              _key: uuid(),
              _type: "block",
              children: [
                {
                  _key: uuid,
                  _type: "span",
                  marks: [],
                  text: variant.text,
                },
              ],
              markDefs: [],
              style: "normal",
            },
          ];
        }
        newVariants.push({
          _type: "contentVariant",
          _key: variant.id,
          intent: {
            _type: "reference",
            _ref: SANITY_INTENT_REFERENCE_ID_CONSTANT[
              variant.intent as keyof typeof SANITY_INTENT_REFERENCE_ID_CONSTANT
            ],
          },
          tone: {
            _type: "reference",
            _ref: SANITY_TONE_REFERENCE_ID_CONSTANT[
              variant.tone as keyof typeof SANITY_TONE_REFERENCE_ID_CONSTANT
            ],
          },
          header: isHeadline ? variant.text : undefined,
          block: isBlock ? blockContent : undefined,
          list: isList ? blockContent : undefined,
        });
      }
    }

    return {
      newPromptItem,
      newVariants,
    };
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
          {propsDocument ? (
            propsDocument && <PreviewPane containerValue={propsDocument} />
          ) : (
            <SpinnerComponent />
          )}
        </Box>
        <Box flex={3} style={{ maxHeight: "100%", overflow: "auto" }}>
          <Stack space={4} padding={4}>
            <>
              {propsDocument ? (
                propsDocument &&
                isPromptVariantContainerDialogOpen && (
                  <Stack space={4} padding={4}>
                    <Box>
                      Container Name:-<b> {propsDocument.name}</b>
                    </Box>
                    {!isVariantMultiselectRequired && (
                      <PromptVariantsMultiSelector
                        options={containerPrompts || []}
                        title="Select Prompts (Showing Intent-Tone Combinations)"
                        onSelect={handlePromptSelect}
                        value={selectedPrompts?.map((p) => p.id)}
                        onUpdate={handlePromptUpdate}
                      />
                    )}

                    {isVariantMultiselectRequired && (
                      <PromptVariantsMultiSelector
                        options={containerVariants || []}
                        title="Select Variants"
                        onSelect={handleVariantSelect}
                        value={selectedVariants?.map((v) => v.id)}
                        onUpdate={handleVariantUpdate}
                      />
                    )}

                    <Flex justify="flex-end" gap={3}>
                      <Button
                        onClick={
                          isVariantMultiselectRequired
                            ? handleContainerFinish
                            : handleContainerNext
                        }
                      >
                        {isVariantMultiselectRequired ? "Finish" : "Next"}
                      </Button>
                      <Button onClick={onClose}>Cancel</Button>
                    </Flex>
                  </Stack>
                )
              ) : (
                <SpinnerComponent />
              )}
            </>
          </Stack>
        </Box>
      </Flex>
    </Box>
  );
};

export default ContainerPromptVariantReviewBox;

function normalizePrompt(propsDocument: string): PromptInterface[] {
  const parsedDocument = JSON.parse(
    propsDocument,
  ) as unknown as PromptJsonInterface;

  if (
    !parsedDocument?.prompts ||
    !Array.isArray(structuredClone(parsedDocument.prompts))
  ) {
    return [];
  }

  return parsedDocument.prompts.map((prompt) => ({
    ...prompt,
    id: uuid(),
  }));
}

function normalizeVariant(propsDocument: string): VariantInterface[] {
  const parsedDocument = JSON.parse(
    propsDocument,
  ) as unknown as VariantsJsonInterface;
  if (
    !parsedDocument?.variants ||
    !Array.isArray(structuredClone(parsedDocument.variants))
  ) {
    return [];
  }

  return parsedDocument.variants.map((variant) => ({
    ...variant,
    id: uuid(),
  }));
}
