import { SanityDocument } from "next-sanity";
import { useDocumentOperation } from "sanity";
import { client } from "../lib/client";

const ContainerPublishAction = (props: SanityDocument) => {
  const { publish } = useDocumentOperation(props.id, props.type);

  return {
    label: "Publish",
    onHandle: async () => {
      const collections = await client.fetch(
        `*[_type == "collection" && references($containerId)]`,
        { containerId: props.id },
      );

      for (const collection of collections) {
        const draftId = `drafts.${collection._id}`;

        // Remove Sanity system fields that don't belong in drafts
        delete collection._rev;
        delete collection._createdAt;
        delete collection._updatedAt;

        // Ensure drafts show up in Sanity Studio
        await client.createOrReplace({
          ...collection,
          _id: draftId,
          _type: "collection",
          _updatedAt: new Date().toISOString(),
          containerEmbedded: false,
          _draft: true, // Forces draft to show in Studio
        });
      }

      publish.execute();
    },

    disabled: publish.disabled,
  };
};

export default ContainerPublishAction;
