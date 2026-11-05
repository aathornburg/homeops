import type { HouseholdMemberApiDto } from "./types";

export async function fetchHouseholdMembers(householdId: string): Promise<HouseholdMemberApiDto[]> {
  const response = await fetch(
    `/api/households/${householdId}/members`
  )

  if (!response.ok) {
    throw new Error(`Could not load household members (${response.status}).`);
  }

  const householdMembers: HouseholdMemberApiDto[] = await response.json();
  return householdMembers;
}