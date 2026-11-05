import { useCallback, useEffect, useState, type ReactNode } from "react";
import { UnsavedChangesContext, type EditingState } from "./unsaved-changes-context";
import { Modal } from "@mantine/core";
import { Button } from "../ui/button";

type UnsavedChangesProviderProps = {
  children: ReactNode;
};

type UnsavedChangesModalState = {
  attemptedAction: () => void;
  modalVisible: boolean;
};

export type UnsavedChangesModalContent = {
  message?: string;
  confirmLabel?: string;
  declineLabel?: string;
};

const defaultModalContent: UnsavedChangesModalContent = {
    message: 'You have unsaved changes. Discard changes and continue?',
    confirmLabel: 'Discard',
    declineLabel: 'Cancel'
  }

export function UnsavedChangesProvider({
  children,
}: UnsavedChangesProviderProps) {
  const [editingState, setEditingState] = useState<EditingState>({
    hasUnsavedChanges: false,
    isSaving: false,
  });

  const [modalState, setModalState] = useState<UnsavedChangesModalState>({
    attemptedAction: () => {},
    modalVisible: false
  });

  const [modalContent, setModalContent] = useState<UnsavedChangesModalContent>(defaultModalContent);

  const reportEditingState = useCallback((state: EditingState) => {
    setEditingState(state);
  }, []);

  function handleBeforeUnload(event: BeforeUnloadEvent) {
    event.preventDefault();
  }

  useEffect(() => {
    if (editingState?.hasUnsavedChanges) {
      window.addEventListener("beforeunload", handleBeforeUnload);
      
      return () => {
        window.removeEventListener("beforeunload", handleBeforeUnload);
      };
    }
  }, [editingState]);

  function requestLeave(action: () => void, content?: UnsavedChangesModalContent) {
    if (editingState.isSaving) return;
    if (editingState.hasUnsavedChanges) {
      setModalContent({
        message: content?.message ?? defaultModalContent.message,
        confirmLabel: content?.confirmLabel ?? defaultModalContent.confirmLabel,
        declineLabel: content?.declineLabel ?? defaultModalContent.declineLabel,
      });

      setModalState({
        attemptedAction: action,
        modalVisible: true
      });

      return;
    };

    action();
  }

  function resetModalState() {
    setModalState({
      attemptedAction: () => {},
      modalVisible: false
    });
  }

  function onConfirmRequested() {
    resetModalState();
    modalState.attemptedAction();
  }

  return (
    <UnsavedChangesContext.Provider
      value={{
        isSaving: editingState.isSaving,
        reportEditingState,
        requestLeave
      }}
    >
      {children}
      <Modal
        opened={ modalState.modalVisible }
        onClose={ resetModalState }
        title="Discard unsaved changes?"
        centered
        size="md"
        padding="lg"
        closeButtonProps={{ "aria-label": "Keep editing" }}
        classNames={{
          content: "bg-(color:--color-background-panel)! text-(color:--color-text-primary)!",
          header: "bg-(color:--color-background-panel)!",
          title: "font-(family-name:--sans)! text-xl! font-bold!",
          close: "text-(color:--color-text-secondary)! hover:bg-(color:--color-surface-hover)!",
        }}
      >
        <p className="m-0 text-base leading-relaxed text-(color:--color-text-secondary)">
          { modalContent.message }
        </p>
        <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-end">
          <Button
            type="button"
            data-autofocus
            className="min-h-11"
            onClick={ resetModalState }
          >
            { modalContent.declineLabel }
          </Button>
          <Button
            type="button"
            variant="secondary"
            className="min-h-11 text-(color:--color-status-danger)!"
            onClick={ onConfirmRequested }
          >
            { modalContent.confirmLabel }
          </Button>
        </div>
      </Modal>
    </UnsavedChangesContext.Provider>
  );
}
