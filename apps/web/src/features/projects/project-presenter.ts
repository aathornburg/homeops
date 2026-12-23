import type { CalendarDate } from "../../shared/types";
import type { TaskModel } from "../tasks/types";
import { prepareTaskPresentation } from "../today/task-presenter";

export function prepareProjectPresentation(tasks: TaskModel[]) {
  const preppedTasks = prepareTaskPresentation(tasks);
  const groupedTasks = groupTasks(tasks);
  
  // prep tasks
  // group tasks
  // return ProjectPresentationModel type
}

function groupTasks(tasks: TaskModel[]): { readyTasks: TaskModel[], waitingTasks: TaskModel[] } {
  return {
    readyTasks: filterReadyTasks(tasks),
    waitingTasks: filterWaitingTasks(tasks)
  }
}

function filterReadyTasks(tasks: TaskModel[]): TaskModel[] {
  return tasks.filter((task: TaskModel) =>
    !!task.prerequisites.length
    || task.prerequisites.every(prerequisite => prerequisite.isCompleted)  
  );
}

function filterWaitingTasks(tasks: TaskModel[]): TaskModel[] {
  return tasks.filter((task: TaskModel) =>
    task.prerequisites?.some(prerequisite => !prerequisite.isCompleted)
  );
}