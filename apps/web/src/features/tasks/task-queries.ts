import { queryOptions } from '@tanstack/react-query';
import { mapTaskApiDtoToTaskModel } from './api/task-api-mapper';
import { fetchIncompleteTasks } from './api/task-api';

export function incompleteTasksQueryOptions(householdId: string) {
  return queryOptions({
    queryKey: ['households', householdId, 'tasks', 'incomplete'],
    queryFn: async () => {
      const taskDtos = await fetchIncompleteTasks(householdId);
      return taskDtos.map(mapTaskApiDtoToTaskModel);
    },
  });
}