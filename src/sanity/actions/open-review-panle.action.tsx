import { useCallback } from "react";
import {
  DocumentActionComponent,
  DocumentActionProps,
  useDocumentOperation,
} from "sanity";
import { useRouter } from "sanity/router";

type PaneSegment = {
  id: string;
  params: Record<string, string>;
  payload?: unknown;
};

type RouterState = {
  panes: PaneSegment[][];
};

const OpenPublishToReviewAction: DocumentActionComponent = (
  props: DocumentActionProps,
) => {
  const { publish } = useDocumentOperation(props.id, props.type);
  const router = useRouter();

  const handleClick = useCallback(() => {
    const panes: PaneSegment[][] = (router.state as RouterState)?.panes ?? [];

    const structurePath = panes
      .flat() // Flatten the nested arrays
      .filter((pane) => Object.keys(pane.params).length === 0) // Only panes with non-empty params
      .map((pane) => pane.id) // Get pane IDs
      .filter(Boolean) // Remove falsy values (e.g., undefined/null)
      .join(";"); // Join into a path

    const redirectPath = `${structurePath},view=review-publish`;
    const encodedPath = encodeURIComponent(redirectPath);

    router.navigateUrl({
      path: `/studio/structure/${encodedPath}`,
    });
  }, [router]);

  return {
    label: publish.disabled ? "Published" : "Open Publish & Review Workflow",
    icon: () => "🚀",
    onHandle: handleClick,
    disabled: !!publish.disabled,
  };
};
export default OpenPublishToReviewAction;
