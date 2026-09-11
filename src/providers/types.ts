/**
 * A single sports clip from a source you are licensed/authorized to redistribute
 * (e.g. a league's official highlights API, a creator who granted permission,
 * or footage you own). Never point this at scraped or watermark-stripped content.
 */
export interface SourceClip {
  id: string;
  title: string;
  sport: string;
  videoUrl: string;
  durationSeconds: number;
  score: number; // provider-defined ranking signal (views, importance, recency, ...)
  publishedAt: string; // ISO 8601
  license: {
    holder: string;
    grantedUse: string; // e.g. "official API redistribution", "creator permission #123"
  };
}

export interface ClipProvider {
  /** Fetch candidate clips for a given topic/sport for the current day. */
  fetchDailyClips(topic: string): Promise<SourceClip[]>;
}
