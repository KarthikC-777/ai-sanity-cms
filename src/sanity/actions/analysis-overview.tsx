import { Button, Flex, Heading, Stack, Text } from "@sanity/ui";

interface AnalysisOverviewProps {
  startAnalysis?: () => void;
  onClose?: () => void;
}

const AnalysisOverview: React.FC<AnalysisOverviewProps> = ({
  startAnalysis,
  onClose,
}) => {
  return (
    <Stack space={4}>
      <Heading as="h1">Analyzing Collection Content</Heading>
      <Text muted>
        This collection has been sent to the Content Intelligence platform where
        it will be analyzed. This will align the content with the core
        taxonomies so that relationships can be drawn between the content in
        this collection and the rest of the corpus.
      </Text>
      <Text muted>
        Once you Start Analysis it may take a few minutes to process. It is safe
        to close this window in the interim. Once the analysis has completed the
        status of the collection will be updated. At that time you will be able
        to review the analysis as the human in the loop.
      </Text>
      <Flex gap={2}>
        <Button tone={`primary`} onClick={startAnalysis}>
          Start Analysis
        </Button>
        <Button tone={"default"} onClick={onClose}>
          Cancel
        </Button>
      </Flex>
    </Stack>
  );
};

export default AnalysisOverview;
