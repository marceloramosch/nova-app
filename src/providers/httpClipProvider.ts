import axios from "axios";
import type { ClipProvider, SourceClip } from "./types.js";

/**
 * Generic REST client for a licensed sports-highlights provider.
 *
 * This is intentionally generic: plug in the base URL and API key of a
 * provider you actually have a license/agreement with (a league's official
 * API, a sports-media licensing platform, etc). It expects the provider to
 * return JSON shaped like SourceClip[] under `data`; adjust `mapResponse`
 * if your provider's schema differs.
 */
export class HttpClipProvider implements ClipProvider {
  constructor(
    private readonly baseUrl: string,
    private readonly apiKey: string,
  ) {}

  async fetchDailyClips(topic: string): Promise<SourceClip[]> {
    const response = await axios.get(`${this.baseUrl}/v1/clips`, {
      params: { topic, window: "24h" },
      headers: this.apiKey ? { Authorization: `Bearer ${this.apiKey}` } : {},
    });

    const rawClips = response.data?.data ?? [];
    return rawClips.map(mapResponse).filter((clip: SourceClip) =>
      Boolean(clip.license?.grantedUse),
    );
  }
}

function mapResponse(raw: any): SourceClip {
  return {
    id: String(raw.id),
    title: raw.title ?? "Untitled clip",
    sport: raw.sport ?? "unknown",
    videoUrl: raw.video_url ?? raw.videoUrl,
    durationSeconds: Number(raw.duration_seconds ?? raw.durationSeconds ?? 0),
    score: Number(raw.score ?? raw.views ?? 0),
    publishedAt: raw.published_at ?? raw.publishedAt ?? new Date().toISOString(),
    license: {
      holder: raw.license?.holder ?? "unknown",
      grantedUse: raw.license?.granted_use ?? raw.license?.grantedUse ?? "",
    },
  };
}
