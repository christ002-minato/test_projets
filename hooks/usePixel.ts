"use client";

import { usePixel as usePixelContext } from "../components/PixelProvider";

export default function usePixel() {
  return usePixelContext();
}
