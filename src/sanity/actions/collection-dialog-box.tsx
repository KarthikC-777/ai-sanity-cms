import PreviewPane from "@/sanity/actions/preview-panel";
import { Classification } from "@sanity/interfaces/ai-ml.interface";
import { Box, Button, Flex, Heading, Stack } from "@sanity/ui";
import { uuid } from "@sanity/uuid";
import { useState } from "react";
import { Collection } from "../../../sanity.types";
import { OptionDialogBox } from "./option-dialog-box";

interface ReferenceItem {
  _type: "reference";
  _key: string;
  _ref: string;
}

export interface CollectionPayloadInterface {
  deliverables?: ReferenceItem[];
  services?: ReferenceItem[];
  capabilities?: ReferenceItem[];
  companies?: ReferenceItem[];
  industries?: ReferenceItem[];
  awards?: ReferenceItem[];
  tags?: ReferenceItem[];
}

export interface CollectionDialogBoxProps {
  onClose: () => void;
  onNext: (notesMapObject: CollectionPayloadInterface) => void;
  onFinish: (notesMapObject: CollectionPayloadInterface) => void;
  collectionValue?: Collection;
  deliverablesOptions?: Classification[] | undefined;
  servicesOptions?: Classification[] | undefined;
  capabilitiesOptions?: Classification[] | undefined;
  companiesOptions?: Classification[] | undefined;
  industriesOptions?: Classification[] | undefined;
  awardsOptions?: Classification[] | undefined;
  tagsOptions?: Classification[] | undefined;
  collectionTitle?: string;
}

const CollectionDialogBox: React.FC<CollectionDialogBoxProps> = ({
  onClose,
  onFinish,
  collectionValue,
  deliverablesOptions,
  servicesOptions,
  capabilitiesOptions,
  companiesOptions,
  industriesOptions,
  awardsOptions,
  tagsOptions,
  collectionTitle,
}) => {
  const [selectedDeliverables, setSelectedDeliverables] = useState<
    string[] | undefined
  >();
  const [selectedService, setSelectedService] = useState<
    string[] | undefined
  >();
  const [selectedCapability, setSelectedCapability] = useState<
    string[] | undefined
  >();
  const [selectedCompany, setSelectedCompany] = useState<
    string[] | undefined
  >();
  const [selectedIndustry, setSelectedIndustry] = useState<
    string[] | undefined
  >();
  const [selectedAwards, setSelectedAwards] = useState<string[] | undefined>();
  const [selectedTags, setSelectedTags] = useState<string[] | undefined>();

  const createReferencePayload = () => {
    const payload: CollectionPayloadInterface = {};

    if (selectedService && selectedService.length > 0) {
      payload.services = [
        ...(payload.services || []),
        ...selectedService.map((service) => ({
          _type: "reference" as const,
          _key: uuid(),
          _ref: service,
        })),
      ];
    }

    if (selectedCapability && selectedCapability.length > 0) {
      payload.capabilities = [
        ...(payload.capabilities || []),
        ...selectedCapability.map((capability) => ({
          _type: "reference" as const,
          _key: uuid(),
          _ref: capability,
        })),
      ];
    }

    if (selectedCompany && selectedCompany.length > 0) {
      payload.companies = [
        ...(payload.companies || []),
        ...selectedCompany.map((company) => ({
          _type: "reference" as const,
          _key: uuid(),
          _ref: company,
        })),
      ];
    }

    if (selectedIndustry && selectedIndustry.length > 0) {
      payload.industries = [
        ...(payload.industries || []),
        ...selectedIndustry.map((industry) => ({
          _type: "reference" as const,
          _key: uuid(),
          _ref: industry,
        })),
      ];
    }

    if (selectedDeliverables && selectedDeliverables.length > 0) {
      payload.deliverables = [
        ...(payload.deliverables || []),
        ...selectedDeliverables.map((deliverable) => ({
          _type: "reference" as const,
          _key: uuid(),
          _ref: deliverable,
        })),
      ];
    }

    if (selectedAwards && selectedAwards.length > 0) {
      payload.awards = [
        ...(payload.awards || []),
        ...selectedAwards.map((award) => ({
          _type: "reference" as const,
          _key: uuid(),
          _ref: award,
        })),
      ];
    }
    if (selectedTags && selectedTags.length > 0) {
      payload.tags = [
        ...(payload.tags || []),
        ...selectedTags.map((tag) => ({
          _type: "reference" as const,
          _key: uuid(),
          _ref: tag,
        })),
      ];
    }

    return payload;
  };
  const handleFinish = () => {
    onFinish(createReferencePayload());
  };

  return (
    <Stack space={4}>
      <Box>
        {collectionTitle && (
          <Box>
            <Box marginBottom={3}>
              <Heading size={4} weight="bold">
                {collectionTitle}
              </Heading>
            </Box>
          </Box>
        )}
        <Flex direction="row" gap={4}>
          {/* Left side: Analysis */}
          <Box flex={3}>
            <Stack space={3} padding={3}>
              {servicesOptions && servicesOptions.length > 0 && (
                <OptionDialogBox
                  selectOptions={servicesOptions}
                  titleName="Services"
                  onSelect={setSelectedService}
                  value={selectedService}
                />
              )}

              {capabilitiesOptions && capabilitiesOptions.length > 0 && (
                <OptionDialogBox
                  selectOptions={capabilitiesOptions}
                  titleName="Capabilities"
                  onSelect={setSelectedCapability}
                  value={selectedCapability}
                />
              )}

              {deliverablesOptions && deliverablesOptions.length > 0 && (
                <OptionDialogBox
                  selectOptions={deliverablesOptions}
                  titleName="Deliverables"
                  onSelect={setSelectedDeliverables}
                  value={selectedDeliverables}
                />
              )}

              {companiesOptions && companiesOptions.length > 0 && (
                <OptionDialogBox
                  selectOptions={companiesOptions}
                  titleName="Companies"
                  onSelect={setSelectedCompany}
                  value={selectedCompany}
                />
              )}

              {industriesOptions && industriesOptions.length > 0 && (
                <OptionDialogBox
                  selectOptions={industriesOptions}
                  titleName="Industries"
                  onSelect={setSelectedIndustry}
                  value={selectedIndustry}
                />
              )}

              {awardsOptions && awardsOptions.length > 0 && (
                <OptionDialogBox
                  selectOptions={awardsOptions}
                  titleName="Awards"
                  onSelect={setSelectedAwards}
                  value={selectedAwards}
                />
              )}

              {tagsOptions && tagsOptions.length > 0 && (
                <OptionDialogBox
                  selectOptions={tagsOptions}
                  titleName="Tags"
                  onSelect={setSelectedTags}
                  value={selectedTags}
                />
              )}

              <Flex gap={2}>
                <Button tone={`primary`} onClick={handleFinish}>
                  {/* TODO: Change this to a NEXT when prompt dialog is ready */}
                  {"Finish"}
                </Button>
                <Button onClick={onClose}>Cancel</Button>
              </Flex>
            </Stack>
          </Box>

          {/* Right side: Preview */}
          <Box
            flex={2}
            style={{
              position: "sticky",
              height: "60%",
              maxHeight: "100vh",
              overflow: "auto",
            }}
          >
            {collectionValue && (
              <PreviewPane collectionValue={collectionValue} />
            )}
          </Box>
        </Flex>
      </Box>
    </Stack>
  );
};
export default CollectionDialogBox;
