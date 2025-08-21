import {
  Box,
  Button,
  Checkbox,
  Flex,
  Heading,
  Label,
  Stack,
  Text,
  TextArea,
} from "@sanity/ui";
import { useEffect, useState } from "react";
import {
  PromptInterface,
  VariantInterface,
} from "../interfaces/ai-ml.interface";

interface SimpleMultiSelectProps {
  options: PromptInterface[] | VariantInterface[];
  title: string;
  onSelect: (items: (PromptInterface | VariantInterface)[] | undefined) => void;
  value: string[] | undefined;
  onUpdate?: (updatedItem: PromptInterface | VariantInterface) => void;
}

interface ExpandedState {
  [key: string]: boolean;
}

export const PromptVariantsMultiSelector: React.FC<SimpleMultiSelectProps> = ({
  options,
  title,
  onSelect,
  value,
  onUpdate,
}) => {
  const [selectedValues, setSelectedValues] = useState<string[]>(value || []);
  const [expandedItems, setExpandedItems] = useState<ExpandedState>({});
  const [editableItems, setEditableItems] = useState<
    (PromptInterface | VariantInterface)[]
  >([...options]);

  useEffect(() => {
    setSelectedValues(value || []);
  }, [value]);

  useEffect(() => {
    setEditableItems([...options]);
  }, [options]);

  const handleChange = (id: string) => {
    const newSelectedValues = selectedValues.includes(id)
      ? selectedValues.filter((v) => v !== id)
      : [...selectedValues, id];

    setSelectedValues(newSelectedValues);

    const selectedItems =
      newSelectedValues.length > 0
        ? editableItems.filter((option) =>
            newSelectedValues.includes(option.id),
          )
        : undefined;

    onSelect(selectedItems);
  };

  const toggleExpand = (id: string) => {
    setExpandedItems((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  };

  const handleFieldUpdate = (id: string, field: string, value: string) => {
    const updatedItems = editableItems.map((item) => {
      if (item.id === id) {
        const updatedItem = { ...item, [field]: value };
        if (onUpdate) {
          onUpdate(updatedItem);
        }
        return updatedItem;
      }
      return item;
    });

    setEditableItems(updatedItems);
  };

  const isPrompt = (
    item: PromptInterface | VariantInterface,
  ): item is PromptInterface => {
    return "prompt_short_text" in item;
  };

  return (
    <Stack space={4}>
      <Heading as="h4" size={2} weight="semibold">
        {title}
      </Heading>

      <Box padding={3} style={{ maxHeight: "600px", overflowY: "auto" }}>
        <Stack space={4}>
          {editableItems?.length > 0 ? (
            editableItems.map((option) => (
              <Box
                key={option.id}
                padding={3}
                style={{
                  border: "1px solid #ddd",
                  borderRadius: "4px",
                }}
              >
                <Flex align="center" justify="space-between">
                  <Flex align="center" style={{ flex: 1 }}>
                    <Checkbox
                      id={option.id}
                      checked={selectedValues.includes(option.id)}
                      onChange={() => handleChange(option.id)}
                    />
                    <Box flex={1} marginLeft={3}>
                      <Label htmlFor={option.id}>
                        {option.intent} – {option.tone}
                      </Label>
                      {isPrompt(option) && (
                        <Box marginTop={2}>
                          <Text size={1} weight="medium">
                            {option.prompt_long_text}
                          </Text>
                        </Box>
                      )}
                    </Box>
                  </Flex>

                  <Button
                    padding={2}
                    text={expandedItems[option.id] ? "▼" : "▶"}
                    onClick={() => toggleExpand(option.id)}
                    fontSize={1}
                    mode="ghost"
                  />
                </Flex>

                {expandedItems[option.id] && (
                  <Box marginTop={4}>
                    <Stack space={4}>
                      {isPrompt(option) ? (
                        <>
                          <Stack space={2}>
                            <Text size={1} weight="semibold">
                              Short Text
                            </Text>
                            <TextArea
                              value={option.prompt_short_text || ""}
                              onChange={(e) =>
                                handleFieldUpdate(
                                  option.id,
                                  "prompt_short_text",
                                  e.currentTarget.value,
                                )
                              }
                              rows={2}
                            />
                          </Stack>
                          <Stack space={2}>
                            <Text size={1} weight="semibold">
                              Long Text
                            </Text>
                            <TextArea
                              value={option.prompt_long_text || ""}
                              onChange={(e) =>
                                handleFieldUpdate(
                                  option.id,
                                  "prompt_long_text",
                                  e.currentTarget.value,
                                )
                              }
                              rows={3}
                            />
                          </Stack>
                          <Stack space={2}>
                            <Text size={1} weight="semibold">
                              Query
                            </Text>
                            <TextArea
                              value={option.prompt_query || ""}
                              onChange={(e) =>
                                handleFieldUpdate(
                                  option.id,
                                  "prompt_query",
                                  e.currentTarget.value,
                                )
                              }
                              rows={3}
                            />
                          </Stack>
                        </>
                      ) : (
                        <Stack space={2}>
                          <Text size={1} weight="semibold">
                            Text
                          </Text>
                          <TextArea
                            value={option.text || ""}
                            onChange={(e) =>
                              handleFieldUpdate(
                                option.id,
                                "text",
                                e.currentTarget.value,
                              )
                            }
                            rows={3}
                          />
                        </Stack>
                      )}
                    </Stack>
                  </Box>
                )}
              </Box>
            ))
          ) : (
            <Box>
              <Text size={2} muted>
                Looks like no variants were suggested
              </Text>
            </Box>
          )}
        </Stack>
      </Box>
    </Stack>
  );
};
