import type { FileRouteTypes } from "../routeTree.gen";

export type RouteDestination = FileRouteTypes['to'];

declare const calendarDateBrand: unique symbol;
export type CalendarDate = string & {
  readonly [calendarDateBrand]: true;
};

export class ApiError extends Error {
  readonly status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}