import { ApiError } from "../../../shared/types";
import type { CreateTaskInput, TaskApiDto, UpdateTaskInput } from "./types";

export async function fetchTask(householdId: string, taskId: string): Promise<TaskApiDto> {
  const response = await fetch(
    `/api/households/${householdId}/tasks/${taskId}`,
  );

  if (!response.ok) {
    throw new Error(`Could not retrieve task (${response.status})`);
  }

  const task: TaskApiDto = await response.json();
  return task;
}

export async function fetchIncompleteTasks(householdId: string): Promise<TaskApiDto[]> {
  const response = await fetch(
    `/api/households/${householdId}/tasks?status=open`,
  );

  if (!response.ok) {
    throw new Error(`Could not load tasks (${response.status}).`);
  }

  const tasks: TaskApiDto[] = await response.json();
  return tasks;
}

export async function fetchProjectTasks(householdId: string, projectId: string): Promise<TaskApiDto[]> {
  const response = await fetch(
    `/api/households/${householdId}/tasks?projectId=${projectId}`,
  );

  if (!response.ok) {
    throw new Error(`Could not load tasks (${response.status}).`);
  }

  const tasks: TaskApiDto[] = await response.json();
  return tasks;
}

export async function createTask(
  householdId: string,
  input: CreateTaskInput,
): Promise<TaskApiDto> {
  const response = await fetch(
    `/api/households/${householdId}/tasks`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(input),
    },
  );

  if (!response.ok) {
    throw new ApiError(`Could not save task.`, response.status);
  }

  return response.json();
}

export async function updateTask(
  householdId: string,
  input: UpdateTaskInput,
): Promise<TaskApiDto> {
  // await new Promise<void>((resolve) => {
  //   setTimeout(resolve, 5000);
  // });

  const { taskId, ...body } = input;

  const response = await fetch(
    `/api/households/${householdId}/tasks/${taskId}/details`,
    {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    },
  );

  if (!response.ok) {
    throw new ApiError(`Could not save task.`, response.status);
  }

  return response.json();
}

export async function completeTask(
  householdId: string,
  taskId: string,
  expectedVersion: number,
): Promise<TaskApiDto> {
  const response = await fetch(
    `/api/households/${householdId}/tasks/${taskId}/complete`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ expectedVersion }),
    },
  );

  if (!response.ok) {
    throw new Error(`Could not complete task (${response.status}).`);
  }

  return response.json();
}


export async function undoCompleteTask(
  householdId: string,
  taskId: string,
  expectedVersion: number,
): Promise<TaskApiDto> {
  const response = await fetch(
    `/api/households/${householdId}/tasks/${taskId}/undo-complete`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ expectedVersion }),
    },
  );

  if (!response.ok) {
    throw new Error(`Could not undo completion of task (${response.status}).`);
  }

  return response.json();
}

export async function reopenTask(
  householdId: string,
  taskId: string,
  expectedVersion: number
): Promise<TaskApiDto> {
    const response = await fetch(
    `/api/households/${householdId}/tasks/${taskId}/reopen`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ expectedVersion }),
    },
  );

  if (!response.ok) {
    throw new Error(`Could not reopen task (${response.status}).`);
  }

  return response.json();
}

export async function undoReopenTask(
  householdId: string,
  taskId: string,
  expectedVersion: number
): Promise<TaskApiDto> {
    const response = await fetch(
    `/api/households/${householdId}/tasks/${taskId}/undo-reopen`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ expectedVersion }),
    },
  );

  if (!response.ok) {
    throw new Error(`Could not undo re-opening task (${response.status}).`);
  }

  return response.json();
}

export async function deleteTask(householdId: string, taskId: string) {
  const response = await fetch(
    `/api/households/${householdId}/tasks/${taskId}`,
    {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' }
    },
  );

  if (!response.ok) {
    throw new Error(`Could not delete task (${response.status}).`);
  }
}
