import { useIsMutating, useMutation } from "@tanstack/react-query";
import type { ChangeTaskStatusVariables } from "./api/types";
import { reopenTask } from "./api/task-api";

export function useReopenTask(householdId: string, taskId: string) {
  return useMutation({
    mutationKey: ['tasks', 'reopen', householdId, taskId],
    mutationFn: ({ expectedVersion }: ChangeTaskStatusVariables) =>
      reopenTask(householdId, taskId, expectedVersion),
    onSuccess(result, { titleTitle}) => {
      
    }
  })
}

export function useIsReopening(householdId: string, taskId: string) {
  return useIsMutating({
    mutationKey: ['tasks', 'reopen', householdId, taskId]
  }) > 0;
}