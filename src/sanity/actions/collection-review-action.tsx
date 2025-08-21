/* eslint-disable @typescript-eslint/no-unused-vars */
import {
  SANITY_INTENT_REFERENCE_ID_CONSTANT,
  SANITY_TONE_REFERENCE_ID_CONSTANT,
} from "@/sanity/constants";
import { client } from "@/sanity/lib/client";
import { Heading, Stack, Text } from "@sanity/ui";
import { uuid } from "@sanity/uuid";
import { SanityDocument } from "next-sanity";
import { useEffect, useMemo, useState } from "react";
import { Collection } from "../../../sanity.types";
import { SpinnerComponent } from "../components/spinner.component";
import {
  AnalysisDataInterface,
  Classification,
  PromptInterface,
} from "../interfaces/ai-ml.interface";
import { updateCollection } from "../util/content.util";
import CollectionDialogBox, {
  CollectionPayloadInterface,
} from "./collection-dialog-box";

const CollectionReview = ({
  onComplete,
  onClose,
  ...props
}: SanityDocument & {
  onComplete: () => void;
  onClose: () => void;
}) => {
  const propsDocument: Collection = props?.draft;
  const collectionId = propsDocument._id.split("drafts.")[1];
  const [isTaxonomyCollectionDialogOpen, setTaxonomyCollectionDialogOpen] =
    useState(true);

  const [isCollectionPromptDialogOpen, setCollectionPromptDialogOpen] =
    useState(false);
  const analysis: AnalysisDataInterface = JSON.parse(
    props?.draft.analysis || "{}",
  );

  const [collectionPromptOptions, setCollectionPromptOptions] = useState<
    PromptInterface[]
  >([]);

  const [selectedPrompts, setSelectedPrompts] = useState<PromptInterface[]>();
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (isLoading) {
      setIsLoading(true);
    }

    if (isTaxonomyCollectionDialogOpen) {
      setTaxonomyCollectionDialogOpen(true);
    }
  }, [isLoading, isTaxonomyCollectionDialogOpen]);

  const {
    taxonomyCollectionServicesOptions,
    taxonomyCollectionCapabilitiesOptions,
    taxonomyCollectionDeliverablesOptions,
    taxonomyCollectionCompaniesOptions,
    taxonomyCollectionIndustriesOptions,
    taxonomyCollectionAwardsOptions,
    taxonomyCollectionTagsOptions,
  } = useMemo(() => {
    const {
      servicesOptions,
      capabilitiesOptions,
      deliverablesOptions,
      companiesOptions,
      industriesOptions,
      awardsOptions,
      tagsOptions,
    } = handleCollectionOptions(propsDocument, analysis);

    return {
      taxonomyCollectionServicesOptions: servicesOptions,
      taxonomyCollectionCapabilitiesOptions: capabilitiesOptions,
      taxonomyCollectionDeliverablesOptions: deliverablesOptions,
      taxonomyCollectionCompaniesOptions: companiesOptions,
      taxonomyCollectionIndustriesOptions: industriesOptions,
      taxonomyCollectionAwardsOptions: awardsOptions,
      taxonomyCollectionTagsOptions: tagsOptions,
    };
  }, [analysis, propsDocument]);

  const handleCollectionNextTaxonomy = async (
    taxonomyUpdate: CollectionPayloadInterface,
  ) => {
    setIsLoading(true);
    setTaxonomyCollectionDialogOpen(false);

    await updateCollection(collectionId, taxonomyUpdate);

    setIsLoading(false);
  };

  const handleCollectionFinishTaxonomy = async (
    taxonomyUpdate: CollectionPayloadInterface,
  ) => {
    setIsLoading(true);
    setTaxonomyCollectionDialogOpen(false);
    await updateCollection(collectionId, taxonomyUpdate);
    const prompts = handlePromptOptions(propsDocument, analysis);
    setCollectionPromptOptions(prompts);
    setCollectionPromptDialogOpen(true);
    onComplete();
    setIsLoading(false);
  };

  // TODO: Uncomment once the prompt dialog is ready
  // const handlePromptSelect = (
  //   prompts: (PromptInterface | VariantInterface)[] | undefined,
  // ) => {
  //   setSelectedPrompts(prompts as PromptInterface[]);
  // };

  // TODO: Uncomment once the prompt dialog is ready
  // const handlePromptUpdate = (
  //   updatedPrompt: PromptInterface | VariantInterface,
  // ) => {
  //   if (selectedPrompts) {
  //     const updatedPrompts = selectedPrompts.map((prompt) =>
  //       prompt.id === updatedPrompt.id
  //         ? (updatedPrompt as PromptInterface)
  //         : prompt,
  //     );
  //     setSelectedPrompts(updatedPrompts);
  //   }
  // };

  // TODO: Uncomment once the prompt dialog is ready
  // const handlePromptFinish = async () => {
  //   await savePrompts()
  //     .then(() => {
  //       setTimeout(() => {
  //         setIsLoading(false);
  //       }, 1000);
  //       onComplete();
  //       setCollectionPromptDialogOpen(false);
  //     })
  //     .catch((error) => {
  //       // eslint-disable-next-line no-console
  //       console.error(error);
  //       setTimeout(() => {
  //         setIsLoading(false);
  //       }, 1000);
  //       setCollectionPromptDialogOpen(false);
  //     });
  // };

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

    if (collectionId) {
      await client
        .patch(`drafts.${collectionId}`)
        .setIfMissing({ prompts: [] })
        .append("prompts", newPromptItem)
        .commit();
    }
  };

  return (
    <Stack space={4}>
      <Stack space={4}>
        <Heading as="h1">Collection Analysis Review</Heading>
        <Text muted>
          The Content Intelligence platform has completed the high level
          analysis of this collection. Please review the suggested taxonomies
          below, selecting the ones that are most appropriate.
        </Text>
        <Text muted>
          If there are any missing taxonomies, after completing this step but
          before continuing to the next step you can manually update them from
          the Taxonomy tab of the Editor.
        </Text>
      </Stack>
      {isLoading && <SpinnerComponent />}
      {isTaxonomyCollectionDialogOpen && (
        <CollectionDialogBox
          onClose={() => {
            setTaxonomyCollectionDialogOpen(false);
            onClose();
          }}
          onNext={handleCollectionNextTaxonomy}
          collectionValue={propsDocument}
          onFinish={handleCollectionFinishTaxonomy}
          deliverablesOptions={taxonomyCollectionDeliverablesOptions}
          servicesOptions={taxonomyCollectionServicesOptions}
          capabilitiesOptions={taxonomyCollectionCapabilitiesOptions}
          companiesOptions={taxonomyCollectionCompaniesOptions}
          industriesOptions={taxonomyCollectionIndustriesOptions}
          awardsOptions={taxonomyCollectionAwardsOptions}
          tagsOptions={taxonomyCollectionTagsOptions}
          collectionTitle={propsDocument.title}
        />
      )}
      {/* TODO: Uncomment this piece of code once the prompt dialog is ready */}
      {/* {isCollectionPromptDialogOpen && (
        <>
          <PromptVariantsMultiSelector
            options={collectionPromptOptions || []}
            title="Collection Prompts"
            onSelect={handlePromptSelect}
            value={selectedPrompts?.map((p) => p.id)}
            onUpdate={handlePromptUpdate}
          />
          <Flex gap={2}>
            <Button tone={`primary`} onClick={handlePromptFinish}>
              Finish
            </Button>
            <Button onClick={onClose}>Cancel</Button>
          </Flex>
        </>
      )} */}
    </Stack>
  );
};
export default CollectionReview;

export const handleCollectionOptions = (
  propDocument: Collection,
  taxonomy: AnalysisDataInterface,
) => {
  const servicesOptions: Classification[] = [];
  const capabilitiesOptions: Classification[] = [];
  const deliverablesOptions: Classification[] = [];
  const companiesOptions: Classification[] = [];
  const industriesOptions: Classification[] = [];
  const awardsOptions: Classification[] = [];
  const tagsOptions: Classification[] = [];

  const collectionClassifications = taxonomy?.classifications[propDocument._id];

  if (collectionClassifications?.service) {
    servicesOptions.push(
      ...collectionClassifications.service.map((eachService) => eachService),
    );
  }

  if (collectionClassifications?.capability) {
    capabilitiesOptions.push(
      ...collectionClassifications.capability.map(
        (eachCapability) => eachCapability,
      ),
    );
  }

  if (collectionClassifications?.deliverable) {
    deliverablesOptions.push(
      ...collectionClassifications.deliverable.map(
        (eachDeliverable) => eachDeliverable,
      ),
    );
  }

  if (collectionClassifications?.company) {
    companiesOptions.push(
      ...collectionClassifications.company.map((eachCompany) => eachCompany),
    );
  }

  if (collectionClassifications?.industry) {
    industriesOptions.push(
      ...collectionClassifications.industry.map((eachIndsutry) => eachIndsutry),
    );
  }

  if (collectionClassifications?.award) {
    awardsOptions.push(
      ...collectionClassifications.award.map((eachAward) => eachAward),
    );
  }

  if (collectionClassifications?.tag) {
    tagsOptions.push(
      ...collectionClassifications.tag.map((eachTag) => eachTag),
    );
  }

  return {
    servicesOptions,
    capabilitiesOptions,
    deliverablesOptions,
    companiesOptions,
    industriesOptions,
    awardsOptions,
    tagsOptions,
  };
};

const handlePromptOptions = (
  propDocument: Collection,
  taxonomy: AnalysisDataInterface,
) => {
  const collectionPrompts = taxonomy?.prompts[propDocument._id];
  for (const promptOption of collectionPrompts) {
    promptOption.id = promptOption.id ?? uuid();
  }
  return collectionPrompts;
};
