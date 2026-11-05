import { queryOptions } from "@tanstack/react-query";
import { fetchHouseholdMembers } from "./api/household-api";

export function householdMembersQueryOptions(householdId: string) {
  return queryOptions({
    queryKey: ['households', householdId, 'members'],
    queryFn: () => fetchHouseholdMembers(householdId),
  });
}