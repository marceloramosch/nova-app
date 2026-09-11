import type { SourceClip } from "../providers/types.js";

/**
 * Ranks candidate clips and returns the top N, most-relevant first.
 * Clips without a documented license grant are dropped upstream by the
 * provider, but we defensively filter again here as a last safety net.
 */
export function selectTopClips(clips: SourceClip[], topN: number): SourceClip[] {
  return clips
    .filter((clip) => Boolean(clip.license?.grantedUse) && clip.durationSeconds > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, topN);
}
