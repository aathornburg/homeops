import { useState } from "react";
import { Button } from "../../shared/ui/button";
import { ApiError } from "../../shared/types";

type TodayCompletedNoticeProps = {
  taskTitle: string;
  description: string;
  onUndo: () => Promise<void>;
}

export function TodayCompletedNoticeComponent(todayCompletedNoticeProps: TodayCompletedNoticeProps) {
  const [isUndoing, setIsUndoing] = useState(false);
  const [undoError, setUndoError] = useState<string | null>(null);

  async function undoTask() {
    if (isUndoing) {
      return;
    }

    setUndoError(null);
    setIsUndoing(true);

    await todayCompletedNoticeProps.onUndo()
      .catch((error) => {
        let errorMessage;
        if (error instanceof ApiError && error.status === 409) {
          errorMessage = 'This task has changed, so this action can no longer be undone';
        } else {
          errorMessage ='We\'re having trouble with this right now';
        }

        setUndoError(errorMessage);
      })
      .finally(() => {
        setIsUndoing(false);
      });
  }

  return (
    <div className="flex justify-between items-center gap-2">
      <div className="flex flex-col">
        <span className="font-semibold text-(--color-text-primary)">{ todayCompletedNoticeProps.description }</span>
        <span>{ todayCompletedNoticeProps.taskTitle }</span>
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