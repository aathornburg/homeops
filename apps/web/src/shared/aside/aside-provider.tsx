import { useState, type ReactNode } from "react"
import { AsideContext, type AsideState } from "./aside-context";
import { useUnsavedChanges } from "../unsaved-changes/unsaved-changes-context";

type AsideProviderProps = {
  children: ReactNode;
}

export function AsideProvider({
  children,
}: AsideProviderProps) {
  const { requestLeave } = useUnsavedChanges();

  const [asideState, setAsideState] = useState<AsideState>({
    mode: 'closed',
  });

  function viewTask(taskId: string) {
    if (
      asideState.mode === 'view-task' &&
      asideState.taskId === taskId
    ) {
      return;
    }

    requestLeave(() => {
      setAsideState({ mode: 'view-task', taskId });
    });
  }

  function editTask(taskId: string) {
    if (
      asideState.mode === 'edit-task' &&
      asideState.taskId === taskId
    ) {
      return;
    }

    requestLeave(() => {
      setAsideState({ mode: 'edit-task', taskId });
    });
  }

  function completeEdit(taskId: string) {
    if (
      asideState.mode !== 'edit-task' ||
      asideState.taskId !== taskId
    ) {
      return;
    }

    setAsideState({ mode: 'view-task', taskId });
  }

  function addTask() {
    requestLeave(() =>
      setAsideState({
        mode: 'add-task',
      })
    );
  }

  function completeAdd() {
    if (asideState.mode !== 'add-task') {
      return;
    }

    setAsideState({ mode: 'closed' });
  }

  function closeTask(taskId?: string) {
    if (asideState.mode === 'closed') {
      return;
    }

    if (taskId !== undefined) {
      const isTaskOpen =
        asideState.mode === 'view-task' ||
        asideState.mode === 'edit-task';

      if (!isTaskOpen || asideState.taskId !== taskId) {
        return;
      }
    }

    requestLeave(() => {
      setAsideState({ mode: 'closed' });
    });
  }

  return (
    <AsideContext.Provider
      value={{
        asideState,
        isAsideOpen: asideState.mode !== 'closed',
        viewTask,
        editTask,
        completeEdit,
        addTask,
        completeAdd,
        closeTask
      }}
      >
      {children}
    </AsideContext.Provider>
  );
}