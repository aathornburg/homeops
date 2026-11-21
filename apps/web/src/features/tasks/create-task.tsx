import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { CreateTaskInput } from "./api/types";
import { notifications } from "@mantine/notifications";
import { createTask, deleteTask } from "./api/task-api";
import { Check } from "lucide-react";
import { incompleteTasksQueryOptions } from "./task-queries";
import { UndoNoticeComponent } from "../../shared/ui/undo-notice";

type CreateTaskVariables = {
  householdId: string;
  input: CreateTaskInput;
};

export function useCreateTask() {
  const queryClient = useQueryClient();

  async function handleUndo(householdId: string, taskId: string, notificationId: string) {
    await deleteTask(householdId, taskId);

    notifications.hide(notificationId);
    
    await queryClient.invalidateQueries({
      queryKey: incompleteTasksQueryOptions(householdId).queryKey,
    });
  }

  return useMutation({
    mutationKey: ['tasks', 'create'],
    mutationFn: (createTaskVariables: CreateTaskVariables) =>
      createTask(createTaskVariables.householdId, createTaskVariables.input),
    onSuccess: (result, variables) => {
      const notificationId = crypto.randomUUID();
      
      notifications.show({
        id: notificationId,
        message: (
          <UndoNoticeComponent
            taskTitle={ result.title }
            description="Task created"
            onUndo={ () => handleUndo(variables.householdId, result.taskId, notificationId) }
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
        queryKey: incompleteTasksQueryOptions(variables.householdId).queryKey,
      });
    }
  });
}