import { queryOptions } from "@tanstack/react-query";
import { fetchProjectDetails, fetchProjects } from "./api/project-api";

export function projectQueryOptions(householdId: string) {
  return queryOptions({
    queryKey: ['hosueholds', householdId, 'projects'],
    queryFn: () => fetchProjects(householdId)
  });
}

export function projectDetailsQueryOptions(householdId: string, projectId: string) {
  return queryOptions({
    queryKey: ['households', householdId, 'projects', projectId],
    queryFn: () => fetchProjectDetails(householdId, projectId)
  });
}