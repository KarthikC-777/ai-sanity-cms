import {
  Box,
  Button,
  Card,
  Code,
  Grid,
  Heading,
  Stack,
  Text,
} from "@sanity/ui";
import { SanityDocument } from "next-sanity";
import { useEffect, useState } from "react";
import { useDocumentOperation } from "sanity";
import ReviewAction from "../actions/review";
import {
  contentWorkFlowOrder,
  contentWorkflowStates,
  getDocumentStatus,
} from "../util/collection-util";

type ReviewActionProps = {
  document: SanityDocument;
  documentId: string;
  type: "collection";
  disabled: boolean;
};

const ReviewAndPublishActionComponent = (props: ReviewActionProps) => {
  const { patch, publish } = useDocumentOperation(props.documentId, props.type);
  const [selectedStatuses, setSelectedStatuses] = useState<string[]>([]);
  const [currentStatus, setCurrentStatus] = useState<string>("");

  // Filter out editedAfterPublish from the workflow order
  const filteredWorkflowOrder = Object.entries(contentWorkFlowOrder)
    .filter(([key]) => key !== "editedAfterPublish")
    // eslint-disable-next-line unicorn/no-array-reduce
    .reduce(
      (obj, [key, value]) => {
        obj[key] = value;
        return obj;
      },
      {} as Record<string, number>,
    );

  useEffect(() => {
    // Get current document status
    const currentStatus = getDocumentStatus(props.document);
    const currentStatusValue = contentWorkFlowOrder[currentStatus];
    setCurrentStatus(currentStatus);

    // Select all statuses with lower or equal order values, excluding editedAfterPublish
    const statusesToSelect = Object.entries(filteredWorkflowOrder)
      .filter(([key, value]) =>
        key === "published"
          ? value <= currentStatusValue
          : value < currentStatusValue,
      )
      .map(([key]) => key);

    setSelectedStatuses(statusesToSelect);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [props.document]);

  const totalItems = Object.keys(filteredWorkflowOrder).length;
  const completedItems = selectedStatuses.length;

  const document = {
    id: props.documentId,
    type: props.type,
    draft: props.document.draft,
    displayed: props.document.displayed,
    historical: props.document.historical,
    published: props.document.published,
    onComplete: () => {
      if (props.document.draft?.review && props.document.draft?.approved) {
        patch.execute([{ set: { published: new Date().toISOString() } }]);
        publish.execute();
      }
      patch.execute([]);
    },
  } as unknown as SanityDocument;

  const reviewAction = ReviewAction(document);

  const handleReEmbed = () => {
    patch.execute([
      {
        set: {
          publish: false,
          embeddings: false,
        },
        unset: ["approved"],
      },
    ]);
  };

  const handleReanalyze = () => {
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
  };

  return (
    <Stack space={4}>
      <Box marginTop={2} marginLeft={4}>
        <Grid columns={2}>
          <Text muted>Workflow</Text>
          <Text muted align={"right"}>
            Step {completedItems + 1} of {totalItems}: {reviewAction.label}
          </Text>
        </Grid>
      </Box>

      {!reviewAction.dialog?.content && (
        <Card padding={4} radius={2}>
          <Stack space={4}>
            <Heading as="h1">Content Intelligence</Heading>
            <Text muted>
              This is the workflow with our Content Intelligence platform to
              prepare your content for publishing. This multi step workflow will
              involve steps where our agentic system will analyze and process
              the content in your collection. Your role as the human in the loop
              is to review the outputs from our system and fill in any of the
              necessary metadata needed before publishing this collection.
            </Text>
            <Text>
              <ol>
                {Object.entries(filteredWorkflowOrder)
                  .sort(([, a], [, b]) => a - b) // Sort by order value
                  .map(([key]) => (
                    <li
                      key={key}
                      style={{
                        color: selectedStatuses.includes(key)
                          ? "springgreen"
                          : contentWorkflowStates[key] === reviewAction.label
                            ? "yellow"
                            : "slategrey",
                        fontWeight:
                          contentWorkflowStates[key] === reviewAction.label
                            ? "bold"
                            : "normal",
                      }}
                    >
                      {contentWorkflowStates[key]}
                    </li>
                  ))}
              </ol>
            </Text>
            <Code as={"aside"}>
              Current Step {completedItems + 1} of {totalItems}:{" "}
              <b>{reviewAction.label}</b>
            </Code>
          </Stack>

          <Stack space={4} marginTop={4}>
            {currentStatus === "editedAfterPublish" ? (
              <Grid columns={2} gap={3}>
                <Button
                  fontSize={1}
                  padding={2}
                  marginWidth={1}
                  tone="suggest"
                  style={{
                    maxWidth: "200px",
                    whiteSpace: "nowrap",
                    padding: "2px",
                    textAlign: "center",
                  }}
                  onClick={handleReEmbed}
                >
                  ReEmbed
                </Button>
                <Button
                  fontSize={1}
                  padding={2}
                  marginWidth={1}
                  tone="suggest"
                  style={{
                    maxWidth: "200px",
                    whiteSpace: "nowrap",
                    padding: "2px",
                    textAlign: "center",
                  }}
                  onClick={handleReanalyze}
                >
                  Reanalyze
                </Button>
              </Grid>
            ) : (
              <Button
                fontSize={1}
                padding={2}
                style={{
                  maxWidth: "200px",
                  whiteSpace: "nowrap",
                  padding: "2px",
                  textAlign: "center",
                }}
                tone="primary"
                onClick={reviewAction.onHandle}
                disabled={
                  typeof reviewAction.disabled === "boolean"
                    ? reviewAction.disabled
                    : Boolean(reviewAction.disabled)
                }
              >
                {completedItems < 1 ? "Start" : "Continue"}
              </Button>
            )}
          </Stack>
        </Card>
      )}

      {reviewAction.dialog?.content && (
        <Stack space={4} padding={4}>
          {reviewAction.dialog?.content}
        </Stack>
      )}
    </Stack>
  );
};

export default ReviewAndPublishActionComponent;
