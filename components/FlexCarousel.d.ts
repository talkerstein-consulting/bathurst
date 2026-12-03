// Types for the react-bits FlexCarousel (components/FlexCarousel.jsx, added by shadcn and
// left as the registry ships it). Only the props this project passes are declared.
import type { CSSProperties, ReactNode } from "react";

export type FlexCarouselItem = {
  src: string;
  alt?: string;
  title?: string;
  subtitle?: string;
};

declare const FlexCarousel: (props: {
  items?: FlexCarouselItem[];
  preset?: "liquid" | "ribbon" | "vortex" | "arch";
  intro?: "rise" | "bloom" | "spin" | "deal" | "fade";
  cardHeight?: number;
  gap?: number;
  radius?: number;
  fit?: "natural" | "portrait" | "square" | "landscape";
  bend?: number;
  reach?: number;
  curl?: number;
  tilt?: number;
  roundness?: number;
  lensWidth?: number;
  lensHeight?: number;
  dispersion?: number;
  liquid?: number;
  followCursor?: boolean;
  squeeze?: number;
  focusOnClick?: boolean;
  autoplay?: boolean;
  interval?: number;
  captions?: boolean;
  /** Left false here: the page must keep its own vertical scroll. */
  captureWheel?: boolean;
  onChange?: (index: number, item: FlexCarouselItem) => void;
  onSelect?: (index: number, item: FlexCarouselItem) => void;
  className?: string;
  style?: CSSProperties;
}) => ReactNode;

export default FlexCarousel;
