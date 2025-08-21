import { Box, Button, Flex, Text } from "@sanity/ui";
import { SanityDocument } from "next-sanity";
import { useCallback, useState } from "react";
import { client } from "../lib/client";
import { AiMlApi } from "../util/ai-ml.utils";

function DeleteCollectionAction(props: SanityDocument) {
  const { id } = props;
  const [isDeleting, setIsDeleting] = useState(false);
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  const handleOpenDialog = useCallback(() => {
    setIsDialogOpen(true);
  }, []);

  const handleCloseDialog = useCallback(() => {
    setIsDialogOpen(false);
  }, []);

  const handleConfirmDelete = async () => {
    setIsDeleting(true);
    setIsDialogOpen(false);
    try {
      const aiMlApi = new AiMlApi();

      await aiMlApi.deleteCollection(id);

      await client
        .transaction()
        .delete(`drafts.${id}`) // Delete draft
        .delete(id) // Delete published
        .commit()
        .then(() => {
          globalThis.history.back();
        });
      //
    } catch (error) {
      // eslint-disable-next-line no-console
      console.error("Error triggering AI Delete API:", error);
    } finally {
      setIsDeleting(false);
    }
  };

  return {
    disabled: isDeleting,
    label: isDeleting ? "Deleting..." : "Delete Collection",
    onHandle: handleOpenDialog,
    dialog: isDialogOpen && {
      type: "dialog",
      onClose: handleCloseDialog,
      header: "Confirm Delete",
      content: (
        <Box padding={4}>
          <Text size={2}>
            Are you sure you want to delete this collection? This action cannot
            be undone.
          </Text>
          <Flex justify="flex-end" gap={3} marginTop={4}>
            <Button
              mode="default"
              onClick={handleCloseDialog}
              disabled={isDeleting}
            >
              Cancel
            </Button>
            <Button
              tone="critical"
              onClick={handleConfirmDelete}
              loading={isDeleting}
            >
              Delete
            </Button>
          </Flex>
        </Box>
      ),
    },
  };
}

export default DeleteCollectionAction;
