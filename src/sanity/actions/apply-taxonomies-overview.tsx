import { Button, Flex, Heading, Stack, Text } from "@sanity/ui";

interface ApplyTaxonomiesOverviewProps {
  confirmation?: () => void;
  onClose?: () => void;
}

const ApplyTaxonomiesOverview: React.FC<ApplyTaxonomiesOverviewProps> = ({
  confirmation,
  onClose,
}) => {
  return (
    <Stack space={4}>
      <Heading as="h1">Apply Taxonomies</Heading>
      <Text muted>
        In the next step we will take the collection level taxonomies you have
        approved and apply them as appropriate to the atomic content.
      </Text>
      <Text muted>
        If there are any taxonomies that were missing from the review you can
        apply them manually by going to the Taxonomy tab of this collection
        editor. Once you are satisfied, feel free to continue.
      </Text>
      <Text muted>
        This will add this content to the Content Intelligence queue. After it
        has been processed the steps on this collection will advance to your
        review of the Atomic content. Feel free to close this window while the
        collection is being processed.
      </Text>
      <Flex gap={2}>
        <Button tone={`primary`} onClick={confirmation}>
          {"Apply"}
        </Button>
        <Button onClick={onClose}>{"Cansel"}</Button>
      </Flex>
    </Stack>
  );
};

export default ApplyTaxonomiesOverview;
