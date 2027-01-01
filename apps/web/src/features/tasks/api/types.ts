import type { JSONContent } from '@tiptap/core';

export type TaskApiDto = {
  taskId: string
  version: number
  title: string
  instructions: JSONContent | null

  status: 'open' | 'completed' | 'cancelled'
  completedAt: string | null
  cancelledAt: string | null
  archivedAt: string | null

  dueDate: string | null
  scheduledDate: string | null

  assignee: {
    householdMemberId: string
    displayName: string
  } | null

  isBlocked: boolean
  blockedDescription: string | null

  capabilities: {
    canComplete: boolean
    canUndoComplete: boolean
  }

  project: {
    projectId: string
    title: string
  } | null

  prerequisites: TaskPrerequisiteApiDto[]
}

export type TaskPrerequisiteApiDto = {
  taskId: string
  title: string
  isCompleted: boolean
}

export type UpdateTaskInput = {
  taskId: string;
  expectedVersion: number;
  title: string;
  assigneeId: string | null;
  projectId: string | null;
  scheduledDate: string | null;
  dueDate: string | null;
  instructions: JSONContent | null;
};

export type CreateTaskInput = {
  title: string;
  assigneeId: string | null;
  projectId: string | null;
  scheduledDate: string | null;
  dueDate: string | null;
  instructions: JSONContent | null;
};

export type ChangeTaskStatusVariables = {
  taskTitle: string;
  expectedVersion: number;
};