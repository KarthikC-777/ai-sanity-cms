import {
  Classification,
  PromptInterface,
  VariantInterface,
} from "@sanity/interfaces/ai-ml.interface";
import {
  Badge,
  Box,
  Button,
  Flex,
  Heading,
  Label,
  Stack,
  TextInput,
} from "@sanity/ui";
import { uuid } from "@sanity/uuid";
import React, { useState } from "react";
import { Container } from "../../../sanity.types";
import { ReferencePayload } from "./atomize-dialog";
import PreviewPane from "./preview-panel";
import RequiredFieldDialog, {
  ValidationErrors,
} from "./required-field-dialog-box";

interface NameDialogProps {
  onClose?: () => void;
  containerType?: string;
  value?: { [key: string]: string };
  onNext: (notesMapObject: ReferencePayload) => void;
  onFinish: (notesMapObject: ReferencePayload) => void;
  currentIndex: number;
  totalItems: number;
  isDisabled?: boolean;
  containerValue?: Container;
  validationErrors?: ValidationErrors;
  schemaType?: { [field: string]: string };
  referenceId: string;
  containerPrompts: PromptInterface[] | VariantInterface[] | undefined;
  selectedPrompts: PromptInterface[] | VariantInterface[] | undefined;
  handlePromptSelect: (
    items: (PromptInterface | VariantInterface)[] | undefined,
  ) => void;
  handlePromptUpdate: (updatedItem: PromptInterface | VariantInterface) => void;
  companiesOptions?: Classification[] | undefined;
  capabilityOptions?: Classification[] | undefined;
  awardsOptions?: Classification[] | undefined;
  tagOptions?: Classification[] | undefined;
  containerName?: string;
}

const NameDialog: React.FC<NameDialogProps> = ({
  onClose,
  value,
  onNext,
  onFinish,
  currentIndex,
  totalItems,
  containerValue,
  containerType,
  isDisabled,
  validationErrors,
  schemaType,
  referenceId,
  // TODO: Uncomment this when prompt dialog is used
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  containerPrompts,
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  selectedPrompts,
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  handlePromptSelect,
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  handlePromptUpdate,
}) => {
  const [requiredFields, setRequiredFields] = useState<{
    [field: string]: unknown;
  }>();
  const [fieldValues, setFieldValues] = useState<{
    [documentId: string]: string;
  }>(value ?? {});

  const [selectedCompanies, setSelectedCompanies] = useState<
    string[] | undefined
  >();
  const [selectedCapability, setSelectedCapability] = useState<
    string[] | undefined
  >();
  const [selectedAward, setSelectedAward] = useState<string[] | undefined>();
  const [selectedTag, setSelectedTag] = useState<string[] | undefined>();
  const createReferencePayload = () => {
    const requiredFieldPayload: Record<string, Record<string, unknown>> = {};
    if (
      schemaType &&
      (schemaType[referenceId as keyof typeof schemaType] === "photo" ||
        schemaType[referenceId as keyof typeof schemaType] === "video" ||
        schemaType[referenceId as keyof typeof schemaType] === "metric")
    ) {
      requiredFieldPayload[referenceId] = {
        [schemaType[referenceId as keyof typeof schemaType]]: {
          name: fieldValues[referenceId],
          ...(requiredFields &&
            (requiredFields[
              schemaType[referenceId as keyof typeof schemaType]
            ] as Record<string, unknown>)),
        },
      };
    }

    const payload: ReferencePayload = {
      [referenceId]: {
        ...requiredFieldPayload[referenceId],
      },
    };

    if (fieldValues[referenceId]) {
      payload[referenceId].name = fieldValues[referenceId];
    }

    if (selectedCompanies && selectedCompanies.length > 0) {
      payload[referenceId].companies = [
        ...(payload[referenceId].companies || []),
        ...selectedCompanies.map((company) => ({
          _type: "reference" as const,
          _key: uuid(),
          _ref: company,
        })),
      ];
    }

    if (selectedCapability && selectedCapability.length > 0) {
      payload[referenceId].capabilities = [
        ...(payload[referenceId].capabilities || []),
        ...selectedCapability.map((capability) => ({
          _type: "reference" as const,
          _key: uuid(),
          _ref: capability,
        })),
      ];
    }

    if (selectedAward && selectedAward.length > 0) {
      payload[referenceId].awards = [
        ...(payload[referenceId].awards || []),
        ...selectedAward.map((award) => ({
          _type: "reference" as const,
          _key: uuid(),
          _ref: award,
        })),
      ];
    }

    if (selectedTag && selectedTag.length > 0) {
      payload[referenceId].tags = [
        ...(payload[referenceId].tags || []),
        ...selectedTag.map((tag) => ({
          _type: "reference" as const,
          _key: uuid(),
          _ref: tag,
        })),
      ];
    }

    return payload;
  };

  const handleNext = () => {
    onNext(createReferencePayload());
    setSelectedCompanies(undefined);
    setSelectedCapability(undefined);
    setSelectedAward(undefined);
    setSelectedTag(undefined);
  };

  const handleFinish = () => {
    onFinish(createReferencePayload());
    setSelectedCompanies(undefined);
    setSelectedCapability(undefined);
    setSelectedAward(undefined);
    setSelectedTag(undefined);
  };

  const handleUpdate = (update: {
    [schemaType: string]: { [field: string]: unknown };
  }) => {
    setRequiredFields({
      ...requiredFields,
      ...update,
    });
  };

  const handleFieldChange = async (referenceId: string, newValue: string) => {
    setFieldValues((prevFieldValues) => ({
      ...prevFieldValues,
      [referenceId]: newValue,
    }));
  };

  const isFormComplete = () => {
    if (
      validationErrors &&
      Object.keys(validationErrors).includes(referenceId) &&
      schemaType
    ) {
      const requiredFieldValues = requiredFields?.[
        schemaType[referenceId as keyof typeof schemaType]
      ] as Record<string, unknown>;
      return !Object.keys(validationErrors[referenceId]).every((field) => {
        return (
          requiredFieldValues &&
          requiredFieldValues[field] &&
          fieldValues[referenceId]?.trim()
        );
      });
    }

    return !(
      !isDisabled ||
      (validationErrors &&
        !Object.keys(validationErrors).includes(referenceId) &&
        fieldValues[referenceId]?.trim())
    );
  };
  return (
    <Box padding={4}>
      <Flex direction="row" gap={4}>
        <Box flex={3}>
          <Stack space={4}>
            {containerType && (
              <Box>
                <Badge fontSize={3} tone={"positive"}>
                  {containerType.toUpperCase()}
                </Badge>
              </Box>
            )}
            <Box>
              <Box marginBottom={2}>
                <Label
                  size={2}
                  style={{
                    color: fieldValues[referenceId] ? `white` : `red`,
                  }}
                >
                  Container Title
                </Label>
              </Box>
              <TextInput
                value={fieldValues[referenceId] || ""}
                onChange={(e) =>
                  handleFieldChange(referenceId, e.currentTarget.value)
                }
                placeholder="Enter the name"
              />
            </Box>
            {validationErrors &&
              Object.keys(validationErrors).includes(referenceId) && (
                <Box>
                  <Heading as={`h3`}>Required Fields</Heading>
                  <RequiredFieldDialog
                    errors={validationErrors}
                    schemaType={schemaType || {}}
                    onUpdate={(updates) => {
                      handleUpdate(updates);
                    }}
                    referenceId={referenceId || ""}
                  />
                </Box>
              )}
            {/* TODO: Uncomment this when prompt dialog is ready */}
            {/* {containerPrompts && (
              <PromptVariantsMultiSelector
                options={containerPrompts || []}
                title="Container Prompts"
                onSelect={handlePromptSelect}
                value={selectedPrompts?.map((p) => p.id)}
                onUpdate={handlePromptUpdate}
              />
            )} */}
            <Flex gap={2}>
              <Button
                onClick={
                  currentIndex === totalItems - 1 ? handleFinish : handleNext
                }
                disabled={isFormComplete()}
                tone={`primary`}
              >
                {currentIndex === totalItems - 1 ? "Finish" : "Next"}
              </Button>
              <Button onClick={onClose}>Cancel</Button>
            </Flex>
          </Stack>
        </Box>
        <Box
          flex={3}
          style={{
            position: "sticky",
            top: "25px",
            width: "50%",
            maxHeight: "100vh",
            overflow: "auto",
          }}
        >
          {containerValue && <PreviewPane containerValue={containerValue} />}
        </Box>
      </Flex>
    </Box>
  );
};
export default NameDialog;
