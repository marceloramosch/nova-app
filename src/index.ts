import { env } from "./config/env.js";
import { HttpClipProvider } from "./providers/httpClipProvider.js";
import { selectTopClips } from "./pipeline/selectTopClips.js";
import { buildCaption } from "./pipeline/buildCaption.js";
import { composeReel, cleanupWorkdir } from "./video/composeReel.js";
import { uploadReel } from "./storage/upload.js";
import { publishReel } from "./publish/instagram.js";

async function main(): Promise<void> {
  console.log(`Fetching daily clips for topic "${env.clipTopic}"...`);
  const provider = new HttpClipProvider(env.clipProviderBaseUrl, env.clipProviderApiKey);
  const candidates = await provider.fetchDailyClips(env.clipTopic);

  const topClips = selectTopClips(candidates, env.topN);
  if (topClips.length === 0) {
    console.log("No licensed clips available today — skipping post.");
    return;
  }
  console.log(`Selected ${topClips.length} clips:`, topClips.map((c) => c.title));

  console.log("Rendering vertical reel...");
  const reelPath = await composeReel(topClips, env.clipTopic);

  console.log("Uploading reel to public storage...");
  const publicVideoUrl = await uploadReel(
    reelPath,
    env.storageUploadUrl,
    env.storageApiKey,
    env.storagePublicBaseUrl,
  );

  const caption = buildCaption(topClips, env.clipTopic);

  console.log("Publishing to Instagram...");
  const mediaId = await publishReel({
    accessToken: env.igAccessToken,
    businessAccountId: env.igBusinessAccountId,
    apiVersion: env.graphApiVersion,
    videoUrl: publicVideoUrl,
    caption,
  });

  console.log(`Published reel with media id: ${mediaId}`);
  await cleanupWorkdir();
}

main().catch((error) => {
  // Log only a safe summary: axios errors embed request config (tokens, headers).
  const status = (error as { response?: { status?: number } })?.response?.status;
  const message = error instanceof Error ? error.message : String(error);
  console.error("Daily reel pipeline failed:", message, status ? `(HTTP ${status})` : "");
  process.exitCode = 1;
});
