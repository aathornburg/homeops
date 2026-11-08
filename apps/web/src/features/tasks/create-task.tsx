import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { CreateTaskInput } from "./api/types";
import { notifications } from "@mantine/notifications";
import { TodayCompletedNoticeComponent } from "../today/today-completed-notice";
import { createTask, deleteTask } from "./api/task-api";
import { Check } from "lucide-react";
import { incompleteTasksQueryOptions } from "./task-queries";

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
    mutationKey: ['tasks', 'update'],
    mutationFn: (updateTaskVariables: CreateTaskVariables) =>
      createTask(updateTaskVariables.householdId, updateTaskVariables.input),
    onSuccess: (result, variables) => {
      const notificationId = crypto.randomUUID();
      
      notifications.show({
        id: notificationId,
        message: (
          <TodayCompletedNoticeComponent
            taskTitle={ result.title }
            description="Task created"
            onUndo={ () => handleUndo(variables.householdId, result.taskId, notificationId) }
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