import { Box, Label, Stack, TextInput } from "@sanity/ui";
import React, { useState } from "react";

export type ValidationErrors = {
  [documentId: string]: {
    [fieldName: string]: string;
  };
};

interface RequiredFieldDialogProps {
  errors: ValidationErrors;
  onUpdate: (updates: {
    [schemaType: string]: { [field: string]: unknown };
  }) => void;
  schemaType: { [field: string]: string };
  // onChange: (documentId: string, fieldName: string, value: string) => void;
  referenceId: string;
}

const RequiredFieldDialog: React.FC<RequiredFieldDialogProps> = ({
  errors,
  onUpdate,
  schemaType,
  referenceId,
}) => {
  const [fieldValues, setFieldValues] = useState<{
    [documentId: string]: {
      [fieldName: string]: string;
    };
  }>({});

  const handleFieldChange = (
    documentId: string,
    fieldName: string,
    value: string,
  ) => {
    // Create updates object with current value
    const updates = {
      ...fieldValues[documentId],
      [fieldName]: value,
    };

    // Set state for future reference
    setFieldValues((prev) => ({
      ...prev,
      [documentId]: updates,
    }));

    // Pass the current updates to parent
    onUpdate({
      [schemaType[documentId]]: updates,
    });
  };

  return (
    <Stack space={4}>
      {Object.entries(errors)
        .filter(([documentId]) => documentId === referenceId)
        .map(([documentId, fieldErrors]) => (
          <Box key={documentId} marginBottom={4}>
            {Object.entries(fieldErrors).map(([fieldName, errorMessage]) => (
              <Box key={fieldName} marginY={3}>
                <Box marginBottom={2} marginTop={4}>
                  <Label
                    size={2}
                    style={{
                      color: fieldValues[documentId]?.[fieldName]
                        ? `white`
                        : `red`,
                    }}
                  >
                    {errorMessage}:
                  </Label>
                </Box>
                <Box marginBottom={2}>
                  <TextInput
                    value={fieldValues[documentId]?.[fieldName] || ""}
                    onChange={(e) =>
                      handleFieldChange(
                        documentId,
                        fieldName,
                        e.currentTarget.value,
                      )
                    }
                    placeholder={fieldName}
                  />
                </Box>
              </Box>
            ))}
          </Box>
        ))}
    </Stack>
  );
};

export default RequiredFieldDialog;
