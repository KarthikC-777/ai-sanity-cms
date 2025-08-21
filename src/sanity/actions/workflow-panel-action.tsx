import { useCallback } from "react";
import {
  DocumentActionComponent,
  DocumentActionProps,
  useDocumentOperation,
} from "sanity";
import { useRouter } from "sanity/router";

export type PaneSegment = {
  id: string;
  params: Record<string, string>;
  payload?: unknown;
};

export type RouterState = {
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

    const redirectPath = `${structurePath},view=intelligence`;
    const encodedPath = encodeURIComponent(redirectPath);

    router.navigateUrl({
      path: `/studio/structure/${encodedPath}`,
    });
  }, [router]);

  const routerState = router.state;
  const panes = routerState.panes as PaneSegment[];
  const pane: PaneSegment[] | undefined =
    panes.length > 0 ? (panes.at(-1) as unknown as PaneSegment[]) : undefined;
  const publishPane = pane ? pane[0].params?.view === "intelligence" : false;

  return {
    label: publish.disabled ? "Published" : "Open Intelligence",
    onHandle: handleClick,
    disabled: !!publish.disabled || publishPane,
  };
};
export default OpenPublishToReviewAction;
