import { client } from "../lib/client";
import { CONTAINER_QUERY } from "../lib/queries";

export const truncateTextWithEllipsis = (
  text: string,
  maxCount: number,
): string => {
  if (text.length <= maxCount) {
    return text;
  }

  const truncated = text.slice(0, maxCount).split(" ");
  truncated.pop(); // Remove the last partial word
  return truncated.join(" ") + "..."; // Rejoin and add ellipsis
};

export const fetchContainer = async (id: string) => {
  if (!id) {
    // eslint-disable-next-line unicorn/no-null
    return null;
  }
  return client.fetch(CONTAINER_QUERY, { _id: id });
};
