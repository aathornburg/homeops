import { queryOptions } from "@tanstack/react-query";
import { fetchProjects } from "./api/project-api";

export function projectQueryOptions(householdId: string) {
  return queryOptions({
    queryKey: ['hosueholds', householdId, 'projects'],
    queryFn: () => fetchProjects(householdId)
  });
}