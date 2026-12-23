import { useCallback, useRef, useState } from "react";

export interface ElementSize {
  width: number;
  height: number;
}

/**
 * Tracks the border-box size of an element in CSS pixels, ignoring transforms. The size is 0 x 0 on
 * the server and until the element is attached; it is then measured before the first paint.
 */
export function useElementSize<T extends Element>(): [
  refCallback: (node: T | null) => void,
  size: ElementSize,
] {
  const [size, setSize] = useState<ElementSize>({ width: 0, height: 0 });
  const observer = useRef<ResizeObserver | null>(null);

  const refCallback = useCallback((node: T | null) => {
    observer.current?.disconnect();
    observer.current = null;
    if (!node) return;

    const update = (width: number, height: number) => {
      setSize((previous) =>
        previous.width === width && previous.height === height ? previous : { width, height },
      );
    };

    if (node instanceof HTMLElement) {
      update(node.offsetWidth, node.offsetHeight);
    } else {
      const { width, height } = node.getBoundingClientRect();
      update(width, height);
    }

    observer.current = new ResizeObserver(([entry]) => {
      const box = entry?.borderBoxSize[0];
      if (box) update(box.inlineSize, box.blockSize);
    });
    observer.current.observe(node, { box: "border-box" });
  }, []);

  return [refCallback, size];
}
