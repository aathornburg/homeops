import type { JSONContent } from "@tiptap/core"
import type { CalendarDate } from "../../shared/types"

export type TaskModel = {
  taskId: string
  version: number
  title: string
  instructions: JSONContent | null

  status: TaskStatus,
  completedAt: string | null
  cancelledAt: string | null
  archivedAt: string | null

  dueDate: CalendarDate | null
  scheduledDate: CalendarDate | null

  assignee: {
    householdMemberId: string
    displayName: string
  } | null

  isBlocked: boolean
  blockedDescription: string | null

  capabilities: {
    canComplete: boolean,
    canUndoComplete: boolean
  }

  project: {
    projectId: string
    title: string
  } | null,

  prerequisites: {
    taskId: string,
    title: string,
    isCompleted: boolean
  }[]
}

export type TaskStatus = 'open' | 'completed' | 'cancelled';

export type TaskPresentationModel = {
  taskId: string,
  version: number,
  title: string,
  instructions: JSONContent | null,
  status: TaskStatus,
  taskCompletionState: TaskCompletionState,
  dueDate: CalendarDate | null,
  scheduledDate: CalendarDate | null,
  projectProjection: ProjectProjection | null,
  assigneeProjection: AssigneeProjection | null,
  prerequisites: PrerequisiteProjection[]
  timing: TaskTiming
}

export type TaskTiming = {
  due: TimingFact | null,
  scheduled: TimingFact | null
}

export type TimingFact = {
  label: string | null
}

export type TaskCompletionState = {
  blocking:
  | { kind: 'unblocked' }
  | { kind: 'blocked'; description: string | null }

  canComplete: boolean
}

export type ProjectProjection = {
  id: string,
  title: string
}

export type AssigneeProjection = {
  memberId: string,
  name: string
}

export type PrerequisiteProjection = {
  taskId: string,
  title: string,
  isCompleted: boolean
}

export type TaskPrimaryAction = {
  action: 'complete' | 'reopen',
  label: string,
  disabled: boolean,
  isPending: boolean,
  onClick: () => void,
  errorMessage: string | null
}
