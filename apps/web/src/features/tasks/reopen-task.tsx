import { useIsMutating, useMutation } from "@tanstack/react-query";
import type { ChangeTaskStatusVariables } from "./api/types";
import { reopenTask, undoReopenTask } from "./api/task-api";
import { useTaskPrimaryActionSuccess } from "./task-primary-action";

export function useReopenTask(householdId: string, taskId: string) {
  return useMutation({
    mutationKey: ['tasks', 'reopen', householdId, taskId],
    mutationFn: ({ expectedVersion }: ChangeTaskStatusVariables) =>
      reopenTask(householdId, taskId, expectedVersion),
    onSuccess: (useTaskPrimaryActionSuccess(householdId, taskId, 'Task reopened', undoReopenTask))
  })
}

export function useIsReopening(householdId: string, taskId: string) {
  return useIsMutating({
    mutationKey: ['tasks', 'reopen', householdId, taskId]
  }) > 0;
}