import { queryOptions } from '@tanstack/react-query';
import { mapTaskApiDtoToTaskModel } from './api/task-api-mapper';
import { fetchIncompleteTasks, fetchProjectTasks, fetchTask } from './api/task-api';

export function taskQueryOptions(householdId: string, taskId: string) {
  return queryOptions({
    queryKey: ['households', householdId, 'tasks', taskId],
    queryFn: async () => {
      const taskDto = await fetchTask(householdId, taskId);
      return mapTaskApiDtoToTaskModel(taskDto);
    },
  });
}

export function incompleteTasksQueryOptions(householdId: string) {
  return queryOptions({
    queryKey: ['households', householdId, 'tasks', 'incomplete'],
    queryFn: async () => {
      const taskDtos = await fetchIncompleteTasks(householdId);
      return taskDtos.map(mapTaskApiDtoToTaskModel);
    },
  });
}

export function projectTasksQueryOptions(householdId: string, projectId: string) {
  return queryOptions({
    queryKey: ['households', householdId, 'projects', projectId, 'tasks'],
    queryFn: async () => {
      const taskDtos = await fetchProjectTasks(householdId, projectId);
      return taskDtos.map(mapTaskApiDtoToTaskModel);
    },
  });
}
