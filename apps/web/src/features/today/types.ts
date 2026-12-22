import type { CalendarDate } from "../../shared/types";
import type { TaskPresentationModel } from "../tasks/types";

export type TodayTasksModel = {
  todayTasks: TaskPresentationModel[],
  upcomingTasks: TaskPresentationModel[],
  unscheduledTasks: TaskPresentationModel[]
}

export type TodayPresentationModel = {
  date: CalendarDate,
  todayTasks: TodayTaskPresentationModel[],
  upcomingTasks: TodayTaskPresentationModel[],
  unscheduledTasks: TodayTaskPresentationModel[]
}

export type TodayTaskPresentationModel = {
  task: TaskPresentationModel,
  timing: TodayTaskTiming
}

export type TodayTaskTiming = {
  due: TimingFact | null,
  scheduled: TimingFact | null
}

export type TimingFact = {
  label: string | null
}

export const TODAY_CATEGORY_ORDER = [
  'overdue',
  'due-today',
  'planned'
] as const;

export type TodayCategory =
  typeof TODAY_CATEGORY_ORDER[number];