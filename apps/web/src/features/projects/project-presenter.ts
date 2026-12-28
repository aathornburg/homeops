import type { CalendarDate } from "../../shared/types";
import { prepareTasksPresentation } from "../tasks/task-presenter";
import type { TaskModel, TaskPresentationModel, TaskCompletionState } from "../tasks/types";
import type { ProjectPresentationModel } from "./types";

export function prepareProjectPresentation(tasks: TaskModel[], referenceDate: CalendarDate): ProjectPresentationModel {
  const preppedTasks: TaskPresentationModel[] = prepareTasksPresentation(tasks, referenceDate);
  const projectPageModel: ProjectPresentationModel = {
    date: referenceDate,
    ...groupTasks(preppedTasks)
  };
  
  return projectPageModel;
}

function groupTasks(tasks: TaskPresentationModel[]): { readyTasks: TaskPresentationModel[], waitingTasks: TaskPresentationModel[], completedTasks: TaskPresentationModel[] } {
  return {
    readyTasks: filterReadyTasks(tasks),
    waitingTasks: filterWaitingTasks(tasks),
    completedTasks: filterCompletedTasks(tasks)
  }
}

function filterReadyTasks(tasks: TaskPresentationModel[]): TaskPresentationModel[] {
  return tasks.filter((task: TaskPresentationModel) =>
    task.status === 'open'
    && task.prerequisites?.every(prerequisite => prerequisite.isCompleted)  
  );
}

function filterWaitingTasks(tasks: TaskPresentationModel[]): TaskPresentationModel[] {
  return tasks.filter((task: TaskPresentationModel) =>
    task.status === 'open'
    && task.prerequisites?.some(prerequisite => !prerequisite.isCompleted)
  );
}

function filterCompletedTasks(tasks: TaskPresentationModel[]): TaskPresentationModel[] {
  return tasks.filter((task: TaskPresentationModel) => task.status === 'completed');
}