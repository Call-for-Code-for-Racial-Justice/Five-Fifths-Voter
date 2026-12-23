import type { MaybeRef } from "vue";
import type { ContentElection } from "~/types/election";
import { toValue } from "vue";

export const useElectionByFfId = async (id: MaybeRef<string>) => {
  const { data: election, status: electionStatus } = await useAsyncData(
    () => `election-${toValue(id)}`,
    () => $fetch<ContentElection>(`/api/content/elections/${encodeURIComponent(toValue(id))}`),
    { watch: [() => toValue(id)] },
  );

  return { election, electionStatus };
};
