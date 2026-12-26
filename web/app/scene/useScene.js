import { useState } from "react";
import { flushSync } from "react-dom";

// With reduced motion, the change is one cross-fade between two still pictures.
export function useScene(first) {
  const [state, setState] = useState(first);
  const change = (next) => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches && document.startViewTransition) {
      document.startViewTransition(() => flushSync(() => setState(next)));
    } else setState(next);
  };
  return [state, change];
}
