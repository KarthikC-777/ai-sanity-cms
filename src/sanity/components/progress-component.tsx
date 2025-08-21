"use client";

import { Card, Stack, Text, ThemeProvider } from "@sanity/ui";

const ProgressComponent = ({
  totalItems,
  completedItems,
}: {
  totalItems: number;
  completedItems: number;
}) => {
  return (
    <ThemeProvider>
      <Card padding={3} shadow={1} marginBottom={3}>
        <Stack space={3}>
          <Text size={2} weight="medium">
            Progress: {completedItems}/{totalItems}
          </Text>

          {/* Native Progress Bar with Sanity UI Styling */}
          <progress
            value={completedItems}
            max={totalItems}
            style={{
              height: "8px",
              width: "100%",
            }}
          />
        </Stack>
      </Card>
    </ThemeProvider>
  );
};

export default ProgressComponent;
