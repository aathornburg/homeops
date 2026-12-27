import type { CalendarDate } from "../../shared/types";
import type { TodayPresentationModel } from "./types";
import type { TaskPresentationModel, TaskModel } from "../tasks/types";
import { prepareTasksPresentation } from "../tasks/task-presenter";
import { groupTasks } from "./task-grouper";

export function prepareTodayPresentation(tasks: TaskModel[], referenceDate: CalendarDate): TodayPresentationModel {
  const preppedTasks: TaskPresentationModel[] = prepareTasksPresentation(tasks, referenceDate);

  return {
    date: referenceDate,
    ...groupTasks(preppedTasks, referenceDate)
  };
}