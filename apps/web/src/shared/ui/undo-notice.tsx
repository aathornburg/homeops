import { useState } from "react";
import { Button } from "../../shared/ui/button";
import { ApiError } from "../../shared/types";

type UndoNoticeProps = {
  taskTitle: string;
  description: string;
  onUndo: () => Promise<void> | void;
  errorMessages?: Map<number, string>;
}

export function UndoNoticeComponent(undoNoticeProps: UndoNoticeProps) {
  const [isUndoing, setIsUndoing] = useState(false);
  const [undoError, setUndoError] = useState<string | null>(null);

  async function undoTask() {
    if (isUndoing) {
      return;
    }

    setUndoError(null);
    setIsUndoing(true);

    try {
      await undoNoticeProps.onUndo()
    } catch (error) {
      let errorMessage = 'We\'re having trouble with this right now';
      
      if (error instanceof ApiError) {
        const customStatusMessage = undoNoticeProps.errorMessages?.get(error.status);

        if (customStatusMessage) {
          errorMessage = customStatusMessage;
        }
      }

      setUndoError(errorMessage);
    } finally {
      setIsUndoing(false);
    }
  }

  return (
    <div className="flex justify-between items-center gap-2">
      <div className="flex flex-col">
        <span className="font-semibold text-(--color-text-primary)">{ undoNoticeProps.description }</span>
        <span>{ undoNoticeProps.taskTitle }</span>
        {
          undoError ? <span role="alert" className="text-(color:--color-status-danger)">{ undoError }</span> : null
        }
      </div>
      <Button
        disabled={ isUndoing ? true : undefined }
        onClick={ undoTask }
      >
        { isUndoing ? 'Undoing...' : 'Undo' }
      </Button>
    </div>
  );
}