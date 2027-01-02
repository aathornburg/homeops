import { notifications } from "@mantine/notifications";
import { Check } from "lucide-react";
import { UndoNoticeComponent } from "../../shared/ui/undo-notice";
import { useAside } from "../../shared/aside/aside-context";
import { useQueryClient, type UseMutationResult } from "@tanstack/react-query";
import { incompleteTasksQueryOptions, projectTasksQueryOptions } from "./task-queries";
import type { TaskApiDto, ChangeTaskStatusVariables } from "./api/types";
import { useCompleteTask, useIsCompletingTask } from "./complete-task";
import { useReopenTask, useIsReopening } from "./reopen-task";
import type { TaskModel, TaskPrimaryAction } from "./types";

export function useTaskPrimaryAction(
  householdId: string,
  selectedTask?: TaskModel
): TaskPrimaryAction | null {
  const taskId = selectedTask?.taskId ?? '';
  const completion = useCompleteTask(householdId, taskId);
  const reopen = useReopenTask(householdId, taskId);
  const isCompleting = useIsCompletingTask(householdId, taskId);
  const isReopening = useIsReopening(householdId, taskId);

  if (!['open', 'completed'].includes(selectedTask?.status || '')) return null;

  const isTaskOpen = selectedTask?.status === 'open';

  function handleOnClick(
    mutation: UseMutationResult<TaskApiDto, Error, ChangeTaskStatusVariables>
  ) {
    if (!selectedTask) return;

    mutation.mutate({
      taskTitle: selectedTask.title,
      expectedVersion: selectedTask.version
    });
  }

  return {
    action: isTaskOpen ? 'complete' : 'reopen',
    label: isTaskOpen ? 'Mark complete' : 'Reopen',
    disabled: isTaskOpen
      ? !selectedTask?.capabilities.canComplete
      : !selectedTask?.capabilities.canUndoComplete,
    isPending: isTaskOpen ? isCompleting : isReopening,
    onClick: () => handleOnClick(isTaskOpen ? completion : reopen),
    errorMessage: completion.isError
      ? 'Error completing the task. Please try again.'
      : reopen.isError
        ? 'Error reopening the task. Please try again.'
        : null
  }
}

export function useTaskPrimaryActionSuccess(
  householdId: string,
  taskId: string,
  description: string,
  undoAction: (householdId: string, taskId: string, expectedVersion: number) => void
) {
  const { closeTask } = useAside();
  const queryClient = useQueryClient();

   async function invalidateTaskQueries(householdId: string, projectId?: string) {
    const invalidations = [
      queryClient.invalidateQueries({
        queryKey: incompleteTasksQueryOptions(householdId).queryKey,
      })
    ];

    if (projectId) {
      invalidations.push(
        queryClient.invalidateQueries({
          queryKey: projectTasksQueryOptions(householdId, projectId).queryKey,
        })
      );
    }

    await Promise.all(invalidations);
  }

  return (result: TaskApiDto, { taskTitle }: ChangeTaskStatusVariables) => {
    async function handleUndo() {
      await undoAction(householdId, taskId, result.version);
      notifications.hide(notificationId);

      await invalidateTaskQueries(householdId, result.project?.projectId);
    }

    closeTask(taskId);
    
    const notificationId = crypto.randomUUID();
    notifications.show({
      id: notificationId,
      message: (
        <UndoNoticeComponent
          taskTitle={ taskTitle }
          description={ description }
          onUndo={ handleUndo }
          errorMessages={new Map([
            [409, "This task has changed, so this action can no longer be undone"],
          ])}
        />
      ),
      autoClose: false,
      color: 'var(--color-status-success)',
      icon: (
        <Check
          size={18}
          color="var(--color-action-on-primary)"
          aria-hidden="true"
        />
      ),
      radius: 'md',
    });

    return invalidateTaskQueries(householdId, result.project?.projectId);
  }
}