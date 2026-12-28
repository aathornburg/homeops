import type { CalendarDate } from "../../shared/types"
import type { TaskPresentationModel } from "../tasks/types"

export type ProjectPresentationModel = {
  date: CalendarDate;
  readyTasks: TaskPresentationModel[];
  waitingTasks: TaskPresentationModel[];
  completedTasks: TaskPresentationModel[];
}