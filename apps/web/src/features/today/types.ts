import type { CalendarDate } from "../../shared/types";
import type { TaskModel, TaskPresentationModel } from "../tasks/types";

export type TodayTasksModel = {
  todayTasks: TaskPresentationModel[],
  upcomingTasks: TaskPresentationModel[],
  unscheduledTasks: TaskPresentationModel[]
}

export type TodayPresentationModel = {
  date: CalendarDate,
  todayTasks: TaskPresentationModel[],
  upcomingTasks: TaskPresentationModel[],
  unscheduledTasks: TaskPresentationModel[]
}

export const TODAY_CATEGORY_ORDER = [
  'overdue',
  'due-today',
  'planned'
] as const;

export type TodayCategory =
  typeof TODAY_CATEGORY_ORDER[number];