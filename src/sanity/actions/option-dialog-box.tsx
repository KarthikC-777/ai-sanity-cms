import { Box, Checkbox, Flex, Grid, Label, Stack, Text } from "@sanity/ui";
import { Dispatch, SetStateAction, useEffect, useState } from "react";
import { SpinnerComponent } from "../components/spinner.component";
import { Classification } from "@sanity/interfaces/ai-ml.interface";

interface OptionDialogBoxProps {
  selectOptions: Classification[];
  titleName: string;
  onSelect: Dispatch<SetStateAction<string[] | undefined>>;
  value: string[] | undefined;
  required?: boolean;
}

export const OptionDialogBox: React.FC<OptionDialogBoxProps> = ({
  selectOptions,
  titleName,
  onSelect,
  value,
  required = false,
}) => {
  const [selectedValues, setSelectedValues] = useState<string[]>(value || []);
  const [optionTitles, setOptionTitles] = useState<{ [key: string]: string }>(
    {},
  );
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    const fetchTitles = async () => {
      const titles: { [key: string]: string } = {};
      setIsLoading(true);
      for (const obj of selectOptions) {
        titles[obj._id] = obj.name || "";
      }
      setOptionTitles(titles);
      setIsLoading(false);
    };

    fetchTitles().then();
  }, [selectOptions]);

  useEffect(() => {
    setSelectedValues(value || []);
  }, [value]);

  const handleChange = (id: string) => {
    const newSelectedValues = selectedValues.includes(id)
      ? selectedValues.filter((v) => v !== id)
      : [...selectedValues, id];
    setSelectedValues(newSelectedValues);
    onSelect(newSelectedValues.length > 0 ? newSelectedValues : undefined);
  };

  if (isLoading) {
    return <SpinnerComponent />;
  }

  const half = Math.ceil(selectOptions.length / 2);

  return (
    <Stack space={3}>
      <Text weight="semibold">
        {titleName}
        {required && " *"}
      </Text>
      <Box padding={2} style={{ maxHeight: "200px", overflowY: "auto" }}>
        <Grid columns={2}>
          <Stack space={2}>
            {selectOptions.slice(0, half).map(
              (obj: Classification) =>
                optionTitles[obj._id] && (
                  <Flex key={obj._id} align="center" padding={2}>
                    <Checkbox
                      id={obj._id}
                      checked={selectedValues.includes(obj._id)}
                      onChange={() => handleChange(obj._id)}
                    />
                    <Box flex={1} marginLeft={2}>
                      <Label htmlFor={obj._id}>{optionTitles[obj._id]}</Label>
                    </Box>
                  </Flex>
                ),
            )}
          </Stack>
          <Stack space={2}>
            {selectOptions.slice(half).map(
              (obj: Classification) =>
                optionTitles[obj._id] && (
                  <Flex key={obj._id} align="center" padding={2}>
                    <Checkbox
                      id={obj._id}
                      checked={selectedValues.includes(obj._id)}
                      onChange={() => handleChange(obj._id)}
                    />
                    <Box flex={1} marginLeft={2}>
                      <Label htmlFor={obj._id}>{optionTitles[obj._id]}</Label>
                    </Box>
                  </Flex>
                ),
            )}
          </Stack>
        </Grid>
      </Box>
    </Stack>
  );
};
