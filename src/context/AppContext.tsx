import { createContext, useContext, useState } from "react";
import type { ReactNode } from "react";

export type Page = "calendar" | "race" | "standings";

interface AppContextValue {
  page: Page;
  selectedRound: number | null;
  geminiKey: string;
  setPage: (p: Page) => void;
  setSelectedRound: (r: number | null) => void;
  setGeminiKey: (k: string) => void;
  navigateToRace: (round: number) => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const [page, setPage] = useState<Page>("calendar");
  const [selectedRound, setSelectedRound] = useState<number | null>(null);
  const [geminiKey, setGeminiKey] = useState(() =>
    localStorage.getItem("gemini_api_key") ?? ""
  );

  function navigateToRace(round: number) {
    setSelectedRound(round);
    setPage("race");
  }

  function handleSetGeminiKey(k: string) {
    setGeminiKey(k);
    localStorage.setItem("gemini_api_key", k);
  }

  return (
    <AppContext.Provider
      value={{
        page,
        selectedRound,
        geminiKey,
        setPage,
        setSelectedRound,
        setGeminiKey: handleSetGeminiKey,
        navigateToRace,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used within AppProvider");
  return ctx;
}
