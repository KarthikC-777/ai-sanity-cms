import { Box, Button, Card, Text } from "@sanity/ui";
import { useEffect, useState } from "react";
import { client as baseClient } from "../lib/client";
import { AiMlApi } from "../util/ai-ml.utils";

const rawClient = baseClient.withConfig({ perspective: "raw" });

export function OrphanContainerDeleteWidget() {
  const [loading, setLoading] = useState(false);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [orphanContainers, setOrphanContainers] = useState<any[]>([]);
  // eslint-disable-next-line unicorn/no-null
  const [deletedCount, setDeletedCount] = useState<number | null>(null);

  const fetchOrphanContainers = async () => {
    try {
      const results = await rawClient.fetch(
        `*[
            _type == "container" &&
            !(_id in path("drafts.*"))&&
            count(*[
            _type == "collection" &&
            (
            references(^._id) 
            )
            ]) == 0 &&
          !defined(photo)
        ]`,
      );
      setOrphanContainers(results);
    } catch (error) {
      // eslint-disable-next-line no-console
      console.error("Failed to fetch orphan containers:", error);
    }
  };

  useEffect(() => {
    fetchOrphanContainers();
  }, []);

  const handleDelete = async () => {
    setLoading(true);
    // eslint-disable-next-line unicorn/no-null
    setDeletedCount(null);

    const aiMlApi = new AiMlApi();
    let deleted = 0;

    for (const container of orphanContainers) {
      try {
        await baseClient.delete(container._id);
        deleted++;
        await aiMlApi.deleteOrphanContainer(container._id);
      } catch (error) {
        // eslint-disable-next-line no-console
        console.error(`Failed to delete container ${container._id}:`, error);
      }
    }

    setDeletedCount(deleted);
    setLoading(false);
    setOrphanContainers([]);
  };

  return (
    <Card padding={4} shadow={1} radius={2} marginTop={400}>
      <Box marginTop={5} marginBottom={3}>
        <Text size={2} weight="bold">
          Orphan Container Cleanup
        </Text>
      </Box>
      <Box marginTop={3} marginBottom={5}>
        <Text size={1} muted>
          {orphanContainers.length > 0
            ? `Found ${orphanContainers.length} orphan container${orphanContainers.length === 1 ? "" : "s"}.`
            : "No orphan containers found."}
        </Text>
      </Box>
      <Button
        tone="critical"
        text={loading ? "Deleting..." : "Delete Orphan Containers"}
        disabled={loading || orphanContainers.length === 0}
        onClick={handleDelete}
      />
      {deletedCount !== null && (
        <Text size={1} style={{ marginTop: "0.5rem" }}>
          {deletedCount} orphan container{deletedCount === 1 ? "" : "s"}{" "}
          deleted.
        </Text>
      )}
    </Card>
  );
}
