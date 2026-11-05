import { createContext, useContext } from "react";

export type HouseholdContextValue = {
  householdId: string;
};

export const HouseholdContext = createContext<HouseholdContextValue | null>(null);

export function useHousehold() {
  const context = useContext(HouseholdContext);

  if (context === null) {
    throw new Error(
      'useHousehold must be used within HouseholdContext.Provider',
    );
  }

  return context;
}