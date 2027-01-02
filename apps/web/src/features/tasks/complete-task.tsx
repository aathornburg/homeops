import { useIsMutating, useMutation, useQueryClient } from "@tanstack/react-query";
import { completeTask, undoCompleteTask } from "./api/task-api";
import type { ChangeTaskStatusVariables } from "./api/types";
import { useTaskPrimaryActionSuccess } from "./task-primary-action";

export function useCompleteTask(householdId: string, taskId: string) {
  return useMutation({
    mutationKey: ['tasks', 'complete', householdId, taskId],
    mutationFn: ({ expectedVersion }: ChangeTaskStatusVariables) =>
      completeTask(householdId, taskId, expectedVersion),
    onSuccess: useTaskPrimaryActionSuccess(householdId, taskId, 'Task completed', undoCompleteTask)
  });
}

export function useIsCompletingTask(householdId: string | null, taskId: string | null) {
  // Mutation Key aligns our is mutating check to just 'tasks', 'complete' mutations
  return useIsMutating({
    mutationKey: ['tasks', 'complete', householdId, taskId]
  }) > 0;
}