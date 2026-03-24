import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { HighScoreEntry } from "../backend.d";
import { useActor } from "./useActor";

export function useAllHighScores() {
  const { actor, isFetching } = useActor();
  return useQuery<HighScoreEntry[]>({
    queryKey: ["highScores"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllHighScores();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useSaveHighScore() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ level, score }: { level: number; score: number }) => {
      if (!actor) throw new Error("No actor");
      await actor.saveHighScore(BigInt(level), BigInt(score));
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["highScores"] });
    },
  });
}
