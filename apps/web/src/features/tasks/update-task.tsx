import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { UpdateTaskInput } from "./api/types";
import { updateTask } from "./api/task-api";
import { notifications } from "@mantine/notifications";
import { Check } from "lucide-react";
import { incompleteTasksQueryOptions } from "./task-queries";
import type { TaskModel } from "./types";
import { UndoNoticeComponent } from "../../shared/ui/undo-notice";

type UpdateTaskVariables = {
  householdId: string;
  input: UpdateTaskInput;
  originalTask: TaskModel;
};

export function useUpdateTask() {
  const queryClient = useQueryClient();

  async function handleUndo(updateTaskVariables: UpdateTaskVariables, notificationId: string, version: number) {
    const { householdId, originalTask } = updateTaskVariables;
    const restoredTask = {
      taskId: originalTask.taskId,
      title: originalTask.title,
      expectedVersion: version,
      assigneeId: originalTask.assignee?.householdMemberId || null,
      projectId: originalTask.project?.projectId ?? null,
      scheduledDate: originalTask.scheduledDate,
      dueDate: originalTask.dueDate,
      instructions: originalTask.instructions
    }

    await updateTask(householdId, restoredTask);
    notifications.hide(notificationId);
    
    await queryClient.invalidateQueries({
      queryKey: incompleteTasksQueryOptions(householdId).queryKey,
    });
  }

  return useMutation({
    mutationKey: ['tasks', 'update'],
    mutationFn: (updateTaskVariables: UpdateTaskVariables) =>
      updateTask(updateTaskVariables.householdId, updateTaskVariables.input),
    onSuccess: (result, variables) => {
      const notificationId = crypto.randomUUID();
      const { version } = result;
      
      notifications.show({
        id: notificationId,
        message: (
          <UndoNoticeComponent
            taskTitle={ result.title }
            description="Task updated"
            onUndo={ () => handleUndo(variables, notificationId, version) }
            errorMessages={new Map([
              [409, "This task has changed, so this action can no longer be undone"],
            ])}
          />
        ),
        autoClose: true,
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
        queryKey: incompleteTasksQueryOptions(variables.householdId).queryKey,
      });
    }
  });
}