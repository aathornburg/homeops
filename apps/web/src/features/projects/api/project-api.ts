import type { ProjectApiDto } from './types';

export async function fetchProjects(householdId: string): Promise<ProjectApiDto[]> {
  const response = await fetch(
    `/api/households/${householdId}/projects`,
  );

  if (!response.ok) {
    throw new Error(`Could not load projects (${response.status}).`);
  }

  const projects: ProjectApiDto[] = await response.json();
  return projects;
}