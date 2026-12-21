import { ApiError } from '../../../shared/types';
import type { CreateProjectInput, ProjectApiDto } from './types';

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

export async function createProject(
  householdId: string,
  input: CreateProjectInput
): Promise<ProjectApiDto> {
  const response = await fetch(
    `/api/households/${householdId}/projects`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(input)
    }
  );

  if (!response.ok) {
    throw new ApiError(`Could not create project.`, response.status);
  }

  return response.json();
}

export async function fetchProjectDetails(
  householdId: string,
  projectId: string
): Promise<ProjectApiDto> {
  const response = await fetch(
    `/api/households/${householdId}/projects/${projectId}`,
  );

  if (!response.ok) {
    throw new Error(`Could not load project (${response.status}).`);
  }

  return await response.json();
}