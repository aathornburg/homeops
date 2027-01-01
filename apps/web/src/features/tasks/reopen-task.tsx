import { useIsMutating, useMutation } from "@tanstack/react-query";

export function useReopenTask(householdId: string, taskId: string) {
  return useMutation({
    mutationKey: ['tasks', 'reopen', householdId, taskId],
    mutationFn: 
  })
}

export function useIsReopening(householdId: string, taskId: string) {
  return useIsMutating({
    mutationKey: ['tasks', 'reopen', householdId, taskId]
  }) > 0;
}