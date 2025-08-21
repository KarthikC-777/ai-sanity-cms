import { Card, Flex, Spinner } from "@sanity/ui";
import React from "react";

export const SpinnerComponent = () => {
  return (
    <Card padding={4}>
      <Flex justify="center">
        <Spinner muted />
      </Flex>
    </Card>
  );
};
