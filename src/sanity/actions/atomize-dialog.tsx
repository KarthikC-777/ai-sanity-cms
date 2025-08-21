import { SanityDocumentStub, Transaction } from "@sanity/client";
import { uuid } from "@sanity/uuid";
import { SanityDocument } from "next-sanity";
import { useEffect, useState } from "react";
import {
  Container,
  ContentBlock,
  FileAsset,
  Headline,
  List,
  Metric,
  Photograph,
  Quote,
  Video,
} from "../../../sanity.types";
import ProgressComponent from "../components/progress-component";
import { SpinnerComponent } from "../components/spinner.component";
import { MAX_COUNT_FOR_TITLE_SUGGESTION } from "../constants";
import { SANITY_COLLECTION_STATUS } from "../enums/sanity.enum";
import { client } from "../lib/client";
import Media from "../util/media.json";
import { truncateTextWithEllipsis } from "../util/notebook.util";
import { Heading, Stack, Text } from "@sanity/ui";

interface ReferenceItem {
  _type: "reference";
  _key: string;
  _ref: string;
}

export interface ContainerItem {
  name?: string;
  companies?: ReferenceItem[];
  capabilities?: ReferenceItem[];
  awards?: ReferenceItem[];
  tags?: ReferenceItem[];

  [key: string]: unknown;
}

export interface ReferencePayload {
  [referenceId: string]: ContainerItem;
}

const AtomizeBox = ({
  onComplete,
  ...props
}: SanityDocument & { onComplete: () => void }) => {
  const [notesLength, setNotesLength] = useState(0);
  const [atomizeCompletedItems, setAtomizeCompletedItems] = useState<number>(0);
  const [isAtomizeDialogOpen, setAtomizeDialogOpen] = useState(false);
  let notebookName = "";
  type SchemaType =
    | "image"
    | "block"
    | "headline"
    | "list"
    | "video"
    | "quote"
    | "metric"
    | "photo"
    | "fileAsset";
  // Lookup dictionary for schema type mappings based on note._type
  const schemaTypeMapping: { [key: string]: string } = {
    image: "image",
    video: "video",
    metric: "metric",
    fileAsset: "fileAsset",
  };

  // Lookup dictionary for styles mapping to schema types
  const styleMapping: { [key: string]: string } = {
    h1: "headline",
    normal: "block",
    h2: "block",
    h3: "block",
    h4: "block",
    h5: "block",
    h6: "block",
    bullet: "list",
    number: "list",
    blockquote: "quote",
  };

  const parseNotes = async () => {
    setAtomizeDialogOpen(true);

    const notebookEntries = props.draft.notes;
    const content: {
      container: Container;
      schemaType: SchemaType;
    }[] = [];

    const notesMapTemp: ReferencePayload = {};
    const requiredFieldsMapTemp: {
      [id: string]: { [key: string]: string };
    } = {};
    const schemaTypeMap: { [id: string]: SchemaType } = {};
    let skip: boolean;

    const clientCompany = props.draft.client
      ? { ...props.draft.client, _key: uuid() }
      : false;

    for (let x = 0; x < notebookEntries.length; x++) {
      let note = notebookEntries[x];
      skip = false;

      // Determine schemaType based on _type and style
      let schemaType = (styleMapping[note?.listItem] ||
        styleMapping[note.style] ||
        schemaTypeMapping[note._type] ||
        "block") as SchemaType;

      const container: Container = {
        _createdAt: new Date().toISOString(),
        _id: uuid(),
        _rev: "0",
        _updatedAt: new Date().toISOString(),
        _type: "container",
        medium: {
          _type: "reference",
          _ref: await client.fetch(
            "*[_type == 'medium' && name == $medium][0]._id",
            {
              medium:
                schemaType === "block"
                  ? "contentBlock"
                  : schemaType === "image"
                    ? "photograph"
                    : schemaType,
            },
          ),
        },
        companies: clientCompany ? [clientCompany] : [],
      };

      let baseValue:
        | Photograph
        | Video
        | Quote
        | ContentBlock
        | Headline
        | List
        | Metric
        | FileAsset;

      switch (schemaType) {
        case "image": {
          notebookName = truncateTextWithEllipsis(
            "image-" + note?._key,
            MAX_COUNT_FOR_TITLE_SUGGESTION,
          );
          baseValue = {
            name: notebookName,
            _type: "photograph",
            image: note,
          };

          if (!baseValue.alt)
            requiredFieldsMapTemp[container._id] = {
              ...requiredFieldsMapTemp[container._id],
              ["alt"]: "Alt Text is required for images.",
            };

          container["photo"] = { ...baseValue, name: notebookName };
          container.name = notebookName;
          break;
        }
        case "video": {
          baseValue = {
            _type: "video",
            vimeo: note?.vimeo,
            looping: note?.vimeo.duration < 45,
            sizzle: note?.vimeo.duration > 60,
          };

          notebookName = truncateTextWithEllipsis(
            note?.name ?? "",
            MAX_COUNT_FOR_TITLE_SUGGESTION,
          );
          container[schemaType] = { ...baseValue, name: notebookName };
          container.name = notebookName;
          break;
        }

        case "block": {
          const text = note.children[0].text || "";

          //To avoid the empty block
          if (text.trim().length === 0) {
            skip = true;
            break;
          }
          // max storing MAX_COUNT_FOR_TITLE_SUGGESTION characters for name
          notebookName = truncateTextWithEllipsis(
            text ?? "",
            MAX_COUNT_FOR_TITLE_SUGGESTION,
          );
          container.name = notebookName;
          if (["h2"].includes(note.style)) {
            if (
              notebookEntries[x + 1]?.listItem === "bullet" ||
              notebookEntries[x + 1]?.listItem === "number"
            ) {
              // Check if followed by list item
              baseValue = {
                _type: "list",
                header: text,
                list: [],
              };
              schemaType = "list";
              const blocks = [];
              // Iterate through items adding list blocks
              while (
                x < notebookEntries.length &&
                (notebookEntries[x + 1]?.listItem === "bullet" ||
                  notebookEntries[x + 1]?.listItem === "number")
              ) {
                x++;
                blocks.push(notebookEntries[x]);
              }
              baseValue.list = blocks;
              if (Media && container.medium) {
                const listMedium = Media.find((a) => a.name === "list");
                container.medium = {
                  _ref: listMedium?._id || container.medium._ref,
                  _type: "reference",
                };
              }
              container.list = { ...baseValue };
            } else if (
              notebookEntries[x + 1]?._type === "block" &&
              !["h2", "blockquote"].includes(notebookEntries[x + 1].style)
            ) {
              // Check if followed by block
              baseValue = {
                _type: "contentBlock",
                header: text,
                block: [],
              };
              schemaType = "block";
              const blocks = [];
              // Iterate through items adding no header blocks
              while (
                x < notebookEntries.length &&
                blocks.length < 3 &&
                notebookEntries[x + 1]?._type === "block" &&
                !["h2", "blockquote"].includes(notebookEntries[x + 1].style)
              ) {
                x++;
                blocks.push(notebookEntries[x]);
              }
              baseValue.block = blocks;
              container.block = { ...baseValue };
            } else {
              // If no additional blocks just set to header
              baseValue = {
                _type: "contentBlock",
                block: [note],
              };
              container.block = { ...baseValue };
            }
          } else {
            baseValue = { _type: "contentBlock", block: [note] };
            container.block = { ...baseValue };
          }
          break;
        }

        case "headline": {
          const text = note.children
            .map((child: { text: string }) => child.text)
            .join("");

          notebookName = truncateTextWithEllipsis(
            text ?? "",
            MAX_COUNT_FOR_TITLE_SUGGESTION,
          );

          baseValue = { _type: "headline", header: text };
          container[schemaType] = { ...baseValue };
          container.name = notebookName;
          break;
        }

        case "list": {
          const listItems = [];
          let header = "";

          // Check if previous item was h2 and capture its text as header
          if (x > 0 && notebookEntries[x - 1].style === "h2") {
            header = notebookEntries[x - 1].children[0].text;
          }

          // Collect all bullet or number list items
          while (
            note?.listItem &&
            (note.listItem === "bullet" || note.listItem === "number")
          ) {
            listItems.push(note);
            x++;
            note = notebookEntries[x];
          }

          const text = listItems[0].children[0].text;
          notebookName = truncateTextWithEllipsis(
            text ?? "",
            MAX_COUNT_FOR_TITLE_SUGGESTION,
          );
          container.name = notebookName;

          baseValue = {
            _type: "list",
            list: listItems,
            header: header,
          };

          container[schemaType] = { ...baseValue };
          x--;
          break;
        }

        case "quote": {
          const text =
            note.children && note.children.length > 0
              ? note.children[0].text
              : "";
          const all_credit =
            text.split(" | ").length > 1 ? text.split(" | ")[1] : undefined;
          const source =
            all_credit && all_credit.split(",").length > 1
              ? all_credit.split(",")[1]
              : undefined;
          const quote =
            text.split(" | ").length > 1 ? text.split(" | ")[0] : text;
          const credit =
            all_credit && all_credit.split(",").length > 1
              ? all_credit.split(",")[0]
              : all_credit;
          notebookName = truncateTextWithEllipsis(
            credit ? `${credit} - "${quote}"` : quote,
            MAX_COUNT_FOR_TITLE_SUGGESTION,
          );
          baseValue = {
            _type: "quote",
            text: quote,
            credit,
            source,
          };
          container.name = notebookName;
          container[schemaType] = { ...baseValue };
          break;
        }

        case "metric": {
          baseValue = {
            _type: "metric",
            prefix: note.prefix,
            value: note.value,
            suffix: note.suffix,
            name: note.name,
          };

          if (!baseValue.value)
            requiredFieldsMapTemp[container._id] = {
              ...requiredFieldsMapTemp[container._id],
              ["value"]: "metric value is required",
            };

          notebookName = truncateTextWithEllipsis(
            note?.name ?? "",
            MAX_COUNT_FOR_TITLE_SUGGESTION,
          );
          container.name = notebookName;
          container[schemaType] = { ...baseValue };
          break;
        }

        case "fileAsset": {
          baseValue = {
            _type: "fileAsset",
            resourceTitle: note?.resourceTitle,
            resourceName: note?.resourceName,
            file: note?.file,
          };

          if (!baseValue.resourceTitle)
            requiredFieldsMapTemp[container._id] = {
              ...requiredFieldsMapTemp[container._id],
              ["resourceTitle"]: "resourceTitle value is required",
            };

          if (!baseValue.resourceName)
            requiredFieldsMapTemp[container._id] = {
              ...requiredFieldsMapTemp[container._id],
              ["resourceName"]: "resourceName value is required",
            };

          notebookName = truncateTextWithEllipsis(
            note?.resourceName ?? "",
            MAX_COUNT_FOR_TITLE_SUGGESTION,
          );
          container.name = notebookName;
          container[schemaType] = { ...baseValue };
          break;
        }
      }

      if (!skip) {
        notesMapTemp[container._id] = { name: schemaType };
        // notesNameMap[container._id] = notebookName;
        schemaTypeMap[container._id] =
          schemaType === "image" ? "photo" : schemaType;
        if (container.name === "...") {
          container.name = `container-${container._id}`;
        }
        content.push({ container, schemaType });
      }
    }

    return content;
  };

  const saveContent = async (
    notes: {
      container: Container;
      schemaType:
        | "photo"
        | "block"
        | "headline"
        | "list"
        | "video"
        | "quote"
        | "metric"
        | "fileAsset";
    }[],
  ) => {
    for (const note of notes) {
      const tile: Container = note.container;
      const schemaType = note.schemaType;
      const content = tile[schemaType];

      if (content) {
        const contents = new Transaction().create({
          ...(content as SanityDocumentStub),
        });
        await client.mutate(contents);
      }

      tile.medium!._type = "reference";
      const container = new Transaction().create(tile);
      await client.mutate(container);

      await client
        .patch(props.draft._id)
        .setIfMissing({ content: [] })
        .insert("after", "content[-1]", [
          {
            _type: "reference",
            _key: uuid(),
            _ref: tile._id,
          },
        ])
        .commit();
      setAtomizeCompletedItems((prev) => prev + 1);
    }

    return client
      .patch(props.draft._id)
      .set({ status: SANITY_COLLECTION_STATUS.PUBLISHING })
      .commit();
  };

  useEffect(() => {
    const fetchData = async () => {
      const parsedNotes = await parseNotes();
      setNotesLength(parsedNotes.length);
      await saveContent(
        parsedNotes.map((note) => ({
          ...note,
          schemaType: note.schemaType === "image" ? "photo" : note.schemaType,
        })),
      );
      onComplete();
    };

    fetchData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (notesLength > 0 && notesLength === atomizeCompletedItems) {
      setAtomizeDialogOpen(false);
    }
  }, [notesLength, atomizeCompletedItems]);

  return (
    isAtomizeDialogOpen && (
      <Stack space={4}>
        <Heading as="h1">Atomizing Collection Content</Heading>
        <Text muted>
          This process is going through the content in the collection Text
          Editor and breaking it up into atomic content. This may take a few
          minutes.
        </Text>
        <SpinnerComponent />
        <ProgressComponent
          totalItems={notesLength}
          completedItems={atomizeCompletedItems}
        />
      </Stack>
    )
  );
};
export default AtomizeBox;
