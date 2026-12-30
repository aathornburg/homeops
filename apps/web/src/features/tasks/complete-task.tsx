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

  // Functions can go here (within our use<> function) if they need access to render-level hooks like useQueryClient
  async function handleUndo(
    householdId: string,
    taskId: string,
    expectedVersion: number,
    notificationId: string,
    projectId?: string,
  ) {
    await undoCompleteTask(householdId, taskId, expectedVersion);
    notifications.hide(notificationId);

    await invalidateTaskQueries(householdId, projectId);
  }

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
            onUndo={ () => handleUndo(householdId, taskId, result.version, notificationId,  result.project?.projectId) }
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

      return invalidateTaskQueries(householdId, result.project?.projectId)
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