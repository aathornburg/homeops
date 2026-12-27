import type { CalendarDate } from "../../shared/types";
import { prepareTaskPresentation, prepareTasksPresentation } from "../tasks/task-presenter";
import type { TaskModel, TaskPresentationModel } from "../tasks/types";
import type { ProjectPresentationModel } from "./types";

export function prepareProjectPresentation(tasks: TaskModel[], referenceDate: CalendarDate): ProjectPresentationModel {
  const preppedTasks: TaskPresentationModel[] = prepareTasksPresentation(tasks, referenceDate);
  const projectPageModel: ProjectPresentationModel = {
    date: referenceDate,
    ...groupTasks(preppedTasks)
  };
  
  return projectPageModel;
}

function groupTasks(tasks: TaskPresentationModel[]): { readyTasks: TaskPresentationModel[], waitingTasks: TaskPresentationModel[] } {
  return {
    readyTasks: filterReadyTasks(tasks),
    waitingTasks: filterWaitingTasks(tasks)
  }
}

function filterReadyTasks(tasks: TaskPresentationModel[]): TaskPresentationModel[] {
  return tasks.filter((task: TaskPresentationModel) =>
    !!task.prerequisites?.length
    || task.prerequisites?.every(prerequisite => prerequisite.isCompleted)  
  );
}

function filterWaitingTasks(tasks: TaskPresentationModel[]): TaskPresentationModel[] {
  return tasks.filter((task: TaskPresentationModel) =>
    task.prerequisites?.some(prerequisite => !prerequisite.isCompleted)
  );
}