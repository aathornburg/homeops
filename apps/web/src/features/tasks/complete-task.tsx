import { useIsMutating, useMutation, useQueryClient } from "@tanstack/react-query";
import { completeTask, undoCompleteTask } from "./api/task-api";
import { incompleteTasksQueryOptions, projectTasksQueryOptions } from "./task-queries";
import { notifications } from "@mantine/notifications";
import { Check } from "lucide-react";
import { useAside } from "../../shared/aside/aside-context";
import { UndoNoticeComponent } from "../../shared/ui/undo-notice";

type CompleteTaskInput = {
  householdId: string;
  taskId: string;
  taskTitle: string;
  expectedVersion: number;
};

export function useCompleteTask() {
  const { closeTask } = useAside();
  const queryClient = useQueryClient();

  async function handleUndo(
    householdId: string,
    taskId: string,
    expectedVersion: number,
    notificationId: string,
  ) {
    await undoCompleteTask(householdId, taskId, expectedVersion);
    notifications.hide(notificationId);

    await queryClient.invalidateQueries(
      { queryKey: incompleteTasksQueryOptions(householdId).queryKey },
    );
  }

  return useMutation({
    mutationKey: ['tasks', 'complete'],
    mutationFn: ({ householdId, taskId, expectedVersion }: CompleteTaskInput) =>
      completeTask(householdId, taskId, expectedVersion),
    onSuccess: (result, { householdId, taskId, taskTitle }) => {
      closeTask(taskId);

      const notificationId = crypto.randomUUID();
      notifications.show({
        id: notificationId,
        message: (
          <UndoNoticeComponent
            taskTitle={ taskTitle }
            description="Task completed"
            onUndo={ () => handleUndo(householdId, taskId, result.version, notificationId) }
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

      return queryClient.invalidateQueries({
        queryKey: incompleteTasksQueryOptions(householdId).queryKey
      });
    }
  });
}

export function useIsCompletingTask(taskId: string | null) {
  // Mutation Key aligns our is mutating check to just 'tasks', 'complete' mutations
  const pendingCount = useIsMutating({
    mutationKey: ['tasks', 'complete'],
    predicate: (mutation) => {
      // Confirms that the taskId for the given mutation matches with what's passed in
      const completeTaskInput = mutation.state.variables as CompleteTaskInput

      return completeTaskInput?.taskId === taskId;
    }
  });

  return pendingCount > 0;
}