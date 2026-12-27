import { calculateDaysBetween, formatShortReadableDate } from "../../shared/calendar-date";
import type { CalendarDate } from "../../shared/types";
import type { TaskModel, TaskPresentationModel } from "./types";

export function prepareTasksPresentation(tasks: TaskModel[], referenceDate: CalendarDate): TaskPresentationModel[] {
  return tasks.map(task => prepareTaskPresentation(task, referenceDate));
}

export function prepareTaskPresentation(task: TaskModel, referenceDate: CalendarDate): TaskPresentationModel {
  return {
    ...task,
    taskCompletionState: {
      blocking: task.isBlocked ? {
        kind: 'blocked',
        description: task.blockedDescription
      } : { kind: 'unblocked' },
      canComplete: task.capabilities.canComplete
    },
    projectProjection: task.project ? {
      id: task.project.projectId,
      title: task.project.title
    } : null,
    assigneeProjection: task.assignee ? {
      memberId: task.assignee.householdMemberId,
      name: task.assignee.displayName
    } : null,
    timing: {
      due: task.dueDate ? {
        label: determineLabel(task.dueDate, referenceDate, true)
      } : null,
      scheduled: task.scheduledDate ? {
        label: determineLabel(task.scheduledDate, referenceDate, false)
      } : null,
    }
  };
}

function determineLabel(date: CalendarDate | null, referenceDate: CalendarDate, isDue: boolean): string | null {
  if (!date) {
    return null;
  }

  const daysBetween = calculateDaysBetween(referenceDate, date);
  const isOverdue = isDue && daysBetween < 0;
  let dateText;

  if (daysBetween === -1) {
    dateText = 'Yesterday';
  } else if (daysBetween === 0) {
    dateText = 'Today';
  } else if (daysBetween === 1) {
    dateText = 'Tomorrow';
  } else {
    dateText = formatShortReadableDate(date);
  }

  return `${isDue ? 'Due' : 'Planned'} ${dateText} ${isOverdue ? '(Overdue)' : ''}`.trim();
}