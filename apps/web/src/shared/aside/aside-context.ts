import { createContext, useContext } from "react";

export type AsideState =
  | { mode: 'closed' }
  | { mode: 'add-task' }
  | { mode: 'view-task'; taskId: string }
  | { mode: 'edit-task'; taskId: string };

export type AsideContextValue = {
  asideState: AsideState,
  isAsideOpen: boolean,
  viewTask: (taskId: string) => void,
  editTask: (taskId: string) => void,
  completeEdit: (taskId: string) => void,
  addTask: () => void,
  completeAdd: () => void,
  closeTask: (taskId?: string) => void
}

export const AsideContext =
  createContext<AsideContextValue | null>(null);

export function useAside() {
  const context = useContext(AsideContext);

  if (context == null) {
    throw new Error(
      "useAside must be used within AsideProvider",
    );
  }

  return context;
}