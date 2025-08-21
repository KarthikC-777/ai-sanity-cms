import { CollapseIcon } from "@sanity/icons";
import { Button, ButtonProps } from "@sanity/ui";
import { Flex } from "@sanity/ui";
import {
  useMemo,
  CSSProperties,
  FC,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import { ExpandIcon } from "@sanity/icons";
import { createPortal } from "react-dom";

export interface AnimationEngineButtonProps extends ButtonProps {
  status: "inactive" | "active" | "pending" | "error";
}

const INITIAL_BUTTON_STATE: AnimationEngineButtonProps = {
  status: "inactive",
  text: "Load Animation Engine Editor",
  icon: ExpandIcon,
  mode: "default",
};
export interface FullscreenComponentProps {
  onFullscreenChange: (isFullscreen: boolean) => void;
  fullscreenCss?: CSSProperties;
  children?: React.ReactNode;
}

export const FullscreenComponent: FC<FullscreenComponentProps> = (
  props: FullscreenComponentProps,
) => {
  const [fullscreenButton, updateFullscreenButton] =
    useState<AnimationEngineButtonProps>(INITIAL_BUTTON_STATE);

  const fullscreenRef = useRef<HTMLDivElement>(null);
  const handleExpandClick = useCallback(async () => {
    if (!fullscreenRef.current) return;
    if (fullscreenButton.status === "inactive") {
      updateFullscreenButton({
        ...fullscreenButton,
        text: "Collapse from Fullscreen (Esc)",
        status: "active",
        icon: CollapseIcon,
      });
      return;
    }

    updateFullscreenButton({
      ...fullscreenButton,
      text: "Load Animation Engine Editor",
      status: "inactive",
      icon: ExpandIcon,
    });
  }, [fullscreenButton]);

  const onFullscreenChange = props.onFullscreenChange;
  useEffect(() => {
    onFullscreenChange(fullscreenButton.status === "active");
  }, [fullscreenButton.status, onFullscreenChange]);

  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape" && fullscreenButton.status === "active") {
        updateFullscreenButton({
          ...fullscreenButton,
          text: "Expand to Fullscreen",
          status: "inactive",
          icon: ExpandIcon,
        });
      }
    };

    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("keydown", handleEscape);
    };
  }, [fullscreenButton]);

  const fullscreenStyle: CSSProperties = useMemo(() => {
    const isFullscreen = fullscreenButton.status === "active";
    if (isFullscreen) {
      return {
        position: "fixed",
        top: 0,
        left: 0,
        width: "100dvw",
        height: "100dvh",
        // literally one lower than whatever nonsense Theater JS uses....
        zIndex: `99999`,
        ...props.fullscreenCss,
      } satisfies CSSProperties;
    }
    return {
      height: "80dvh",
      zIndex: "auto",
    };
  }, [fullscreenButton.status, props.fullscreenCss]);

  const content = (
    <Flex
      id="animation-engine-container"
      ref={fullscreenRef}
      style={fullscreenStyle}
      direction="column"
    >
      {fullscreenButton.status === "active" && props.children}
      <Flex
        direction={fullscreenButton.status === "active" ? "row-reverse" : "row"}
        gap={2}
        size={1}
        padding={2}
        style={
          fullscreenButton.status === "active"
            ? {
                position: "fixed",
                bottom: "5px",
                right: "5px",
              }
            : {}
        }
      >
        <Button
          icon={
            fullscreenButton.status === "inactive" ? ExpandIcon : CollapseIcon
          }
          onClick={handleExpandClick}
          text={fullscreenButton.text}
        />
      </Flex>
    </Flex>
  );

  // now render it.
  // return content;
  return fullscreenButton.status === "active"
    ? createPortal(content, document.body)
    : content;
};
