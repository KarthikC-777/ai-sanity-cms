import { RobotIcon } from "@sanity/icons";
import { Box, Button, Flex, Stack, Text } from "@sanity/ui";
import { useState } from "react";
import { SanityDocument, useDocumentOperation } from "sanity";
import { RouterState, useRouter } from "sanity/router";
import { Container } from "../../../sanity.types";
import { PaneSegment } from "../actions/workflow-panel-action";
import { SANITY_CONSTANTS_ID } from "../constants";
import { AiMlApi } from "../util/ai-ml.utils";
import ContainerPromptVariantReviewBox from "./container-prompt-variant-component";
import { SpinnerComponent } from "./spinner.component";

type GenerateActionProps = {
  document: SanityDocument;
  documentId: string;
  type: "collection";
  disabled: boolean;
};

const PromptAndVariantGenerator = (props: GenerateActionProps) => {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const { patch, publish } = useDocumentOperation(props.documentId, props.type);

  const { draft } = props.document as unknown as { draft: Container };
  const { published } = props.document as unknown as { published: Container };
  const allowedMediaRefs: string[] = [
    SANITY_CONSTANTS_ID.DEVELOP.HEADLINE,
    SANITY_CONSTANTS_ID.DEVELOP.CONTENT_BLOCK,
    SANITY_CONSTANTS_ID.DEVELOP.LIST,
  ];
  const aiMlApi = new AiMlApi();
  const handleGenerate = async () => {
    setIsLoading(true);

    try {
      const documentId = draft?._id ?? "drafts." + published?._id;

      patch.execute([
        {
          set: {
            promptsGenerating: true,
            variantsGenerating: true,
            promptsFailure: false,
            variantsFailure: false,
          },
        },
      ]);

      // 1 second delay to simulate API call
      await new Promise((resolve) => setTimeout(resolve, 1000));
      await aiMlApi.analyzeContainerPrompts(documentId);
      await aiMlApi.analyzeContainerVariants(documentId);
    } catch (error) {
      // eslint-disable-next-line no-console
      console.error("API call failed:", error);
      patch.execute([
        {
          set: {
            variantsGenerating: false,
            promptsGenerating: false,
            promptsFailure: true,
            variantsFailure: true,
          },
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCompletePromptGenerationReview = async () => {
    patch.execute([
      {
        unset: ["promptsJson", "variantsJson"],
        set: {
          promptsGenerating: false,
          variantsGenerating: false,
          promptsFailure: false,
          variantsFailure: false,
        },
      },
    ]);
    publish.execute();
  };

  const handleCloseGenerationReview = () => {
    const panes = ((router.state as RouterState)?.panes ??
      []) as PaneSegment[][];

    const structurePath = panes
      .flat() // Flatten the nested arrays
      .filter((pane) => Object.keys(pane.params).length === 0) // Only panes with non-empty params
      .map((pane) => pane.id) // Get pane IDs
      .filter(Boolean) // Remove falsy values
      .join(";"); // Join into a path

    const redirectPath = `${structurePath}`;
    const encodedPath = encodeURIComponent(redirectPath);

    router.navigateUrl({
      path: `/studio/structure/${encodedPath}`,
    });
  };

  return draft?.promptsGenerating || draft?.variantsGenerating ? (
    <Stack space={4} padding={4}>
      <Flex align="center" gap={4}>
        <SpinnerComponent />
        <Stack space={3}>
          <Text size={2} weight="semibold">
            Generating Prompts & Variants
          </Text>
          <Text size={1} muted>
            Please wait while we process your request...
          </Text>
        </Stack>
      </Flex>
    </Stack>
  ) : draft?.promptsGenerated &&
    draft?.promptsJson &&
    draft?.promptsJson?.length > 0 &&
    draft?.variantsGenerated &&
    draft?.variantsJson &&
    draft?.variantsJson?.length > 0 ? (
    <Stack>
      <Box marginLeft={6} marginTop={5} flex={1}>
        <ContainerPromptVariantReviewBox
          {...props.document}
          onComplete={handleCompletePromptGenerationReview}
          onClose={handleCloseGenerationReview}
        />
      </Box>
    </Stack>
  ) : (
    <Stack space={4} marginTop={4}>
      <Box marginLeft={6}>
        {draft?.promptsFailure || draft?.variantsFailure ? (
          <Box marginTop={4} marginBottom={4}>
            <Text size={1} muted>
              ⚠️ Failed to generate prompts and variants earlier. Please try
              again.
            </Text>
          </Box>
        ) : undefined}
        <Text size={1} muted>
          ⚠️ Prompts and Variants can only be generated for the following media
          types: <strong>Headline</strong>, <strong>ContentBlock</strong>, and{" "}
          <strong>List</strong>.
        </Text>
      </Box>

      {allowedMediaRefs.includes(
        draft?.medium?._ref || published?.medium?._ref || "",
      ) ? (
        <Box marginLeft={6}>
          <Flex justify="flex-start">
            <Button
              size={1}
              radius={3}
              icon={RobotIcon}
              text="Generate Prompt And Variant"
              onClick={handleGenerate}
              disabled={isLoading}
              tone="primary"
            />
          </Flex>
        </Box>
      ) : (
        <Box marginLeft={6} />
      )}
    </Stack>
  );
};

export default PromptAndVariantGenerator;
