"use client";

import { createContext, useContext, useState, type ReactNode } from "react";

const PresentModeContext = createContext<{ present: boolean; toggle: () => void }>({
  present: false,
  toggle: () => {},
});

// "Present" mode hides admin affordances (row actions, inline edit controls)
// for screen-sharing / walkthroughs. Session-only — intentionally not
// persisted, so it always starts off.
export function PresentModeProvider({ children }: { children: ReactNode }) {
  const [present, setPresent] = useState(false);
  return (
    <PresentModeContext.Provider value={{ present, toggle: () => setPresent((p) => !p) }}>
      {children}
    </PresentModeContext.Provider>
  );
}

export function usePresentMode() {
  return useContext(PresentModeContext);
}
