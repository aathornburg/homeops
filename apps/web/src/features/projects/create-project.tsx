import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { CreateProjectInput } from "./api/types";
import { createProject } from "./api/project-api";
import { incompleteTasksQueryOptions } from "../tasks/task-queries";
import { notifications } from "@mantine/notifications";
import { Check } from "lucide-react";
import { projectQueryOptions } from "./project-queries";
import { UndoNoticeComponent } from "../../shared/ui/undo-notice";

type CreateProjectVariables = {
  householdId: string;
  input: CreateProjectInput
}

export function useCreateProject() {
  const queryClient = useQueryClient();

    async function handleUndo(householdId: string, projectId: string, notificationId: string) {
      // await deleteProject(householdId, projectId);
      console.log(projectId);
  
      notifications.hide(notificationId);
      
      await queryClient.invalidateQueries({
        queryKey: incompleteTasksQueryOptions(householdId).queryKey,
      });
    }

  return useMutation({
    mutationKey: ['projects', 'create'],
    mutationFn: (createProjectVariables: CreateProjectVariables) =>
      createProject(createProjectVariables.householdId, createProjectVariables.input),
    onSuccess: (result, variables) => {
      const notificationId = crypto.randomUUID();
      
      notifications.show({
        id: notificationId,
        message: (
          <UndoNoticeComponent
            taskTitle={ result.title }
            description="Project created"
            onUndo={ () => handleUndo(variables.householdId, result.projectId, notificationId) }
            errorMessages={new Map([
              [409, "This project has changed, so this action can no longer be undone"],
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
        queryKey: projectQueryOptions(variables.householdId).queryKey,
      });
    }
  });
}