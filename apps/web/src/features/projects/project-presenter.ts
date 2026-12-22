import type { TaskModel } from "../tasks/types";

export function prepareProjectPresentation(tasks: TaskModel[]) {
  // prep tasks
  // group tasks
  // return ProjectPresentationModel type
}

function groupTasks(tasks: TaskModel[]): { readyTasks: TaskModel[], waitingTasks: TaskModel[] } {
  const readyTasks = [];
  const waitingTasks = [];

  return {
    readyTasks,
    waitingTasks
  }
}