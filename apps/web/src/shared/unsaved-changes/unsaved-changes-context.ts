import { createContext, useContext } from "react";
import type { UnsavedChangesModalContent } from "./unsaved-changes-provider";

export type EditingState = {
  hasUnsavedChanges: boolean;
  isSaving: boolean;
};

export type UnsavedChangesContextValue = {
  isSaving: boolean;
  reportEditingState: (state: EditingState) => void;
  requestLeave: (action: () => void, content?: UnsavedChangesModalContent) => void;
};

export const UnsavedChangesContext =
  createContext<UnsavedChangesContextValue | null>(null);

export function useUnsavedChanges() {
  const context = useContext(UnsavedChangesContext);

  if (context === null) {
    throw new Error(
      "useUnsavedChanges must be used within UnsavedChangesProvider",
    );
  }

  return context;
}