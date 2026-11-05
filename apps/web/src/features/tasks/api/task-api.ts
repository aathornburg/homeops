import { ApiError } from "../../../shared/types";
import type { TaskApiDto, UpdateTaskInput } from "./types";

export async function fetchIncompleteTasks(householdId: string): Promise<TaskApiDto[]> {
  // Example: the HTTP portion inside your async function.
  const response = await fetch(
    `/api/households/${householdId}/tasks?status=open&archived=false`,
  );

  if (!response.ok) {
    throw new Error(`Could not load tasks (${response.status}).`);
  }

  const tasks: TaskApiDto[] = await response.json();
  return tasks;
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
