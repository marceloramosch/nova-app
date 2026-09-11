import type { SourceClip } from "../providers/types.js";

/** Builds the Instagram caption listing the ranked clips and crediting sources. */
export function buildCaption(clips: SourceClip[], topic: string): string {
  const dateLabel = new Date().toLocaleDateString("es-ES", {
    day: "2-digit",
    month: "long",
  });

  const ranking = clips
    .map((clip, index) => `${index + 1}. ${clip.title}`)
    .join("\n");

  const credits = [...new Set(clips.map((clip) => clip.license.holder))]
    .map((holder) => `@${holder.replace(/\s+/g, "")}`)
    .join(" ");

  const hashtags = `#${topic} #top5 #highlights #deportes`;

  return [
    `🏆 TOP 5 ${topic.toUpperCase()} — ${dateLabel}`,
    "",
    ranking,
    "",
    `Créditos: ${credits}`,
    "",
    hashtags,
  ].join("\n");
}
