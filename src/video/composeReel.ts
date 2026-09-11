import { createWriteStream } from "node:fs";
import { mkdir, writeFile, rm } from "node:fs/promises";
import path from "node:path";
import axios from "axios";
import ffmpegStatic from "ffmpeg-static";
import ffmpeg from "fluent-ffmpeg";
import type { SourceClip } from "../providers/types.js";

const ffmpegPath = ffmpegStatic as unknown as string | null;
if (ffmpegPath) {
  ffmpeg.setFfmpegPath(ffmpegPath);
}

const WORKDIR = path.resolve("tmp", "reel-build");
const TARGET_WIDTH = 1080;
const TARGET_HEIGHT = 1920;

/** Downloads a clip to disk so ffmpeg can operate on a local file. */
async function downloadClip(clip: SourceClip, destPath: string): Promise<void> {
  const response = await axios.get<NodeJS.ReadableStream>(clip.videoUrl, {
    responseType: "stream",
  });
  await new Promise<void>((resolve, reject) => {
    const writer = createWriteStream(destPath);
    response.data.pipe(writer);
    writer.on("finish", resolve);
    writer.on("error", reject);
  });
}

/** Scales/pads a clip to vertical 9:16 and burns in its rank/title caption. */
function renderSegment(
  inputPath: string,
  outputPath: string,
  rank: number,
  title: string,
): Promise<void> {
  const caption = `#${rank}  ${title}`.replace(/'/g, "\\'").replace(/:/g, "\\:");

  return new Promise((resolve, reject) => {
    ffmpeg(inputPath)
      .videoFilters([
        `scale=${TARGET_WIDTH}:${TARGET_HEIGHT}:force_original_aspect_ratio=decrease`,
        `pad=${TARGET_WIDTH}:${TARGET_HEIGHT}:(ow-iw)/2:(oh-ih)/2:color=black`,
        `drawtext=text='${caption}':fontcolor=white:fontsize=64:box=1:boxcolor=black@0.5:boxborderw=20:x=(w-text_w)/2:y=h-260`,
      ])
      .outputOptions(["-c:v libx264", "-preset veryfast", "-crf 20", "-c:a aac"])
      .on("error", reject)
      .on("end", () => resolve())
      .save(outputPath);
  });
}

function concatSegments(segmentPaths: string[], outputPath: string): Promise<void> {
  const listFile = path.join(WORKDIR, "concat-list.txt");
  const listContent = segmentPaths.map((p) => `file '${p}'`).join("\n");

  return writeFile(listFile, listContent).then(
    () =>
      new Promise<void>((resolve, reject) => {
        ffmpeg()
          .input(listFile)
          .inputOptions(["-f concat", "-safe 0"])
          .outputOptions(["-c copy"])
          .on("error", reject)
          .on("end", () => resolve())
          .save(outputPath);
      }),
  );
}

/**
 * Downloads the given ranked clips, burns in "#N Title" captions, and
 * concatenates them into a single vertical reel ready for Instagram.
 * Returns the local path to the rendered MP4.
 */
export async function composeReel(clips: SourceClip[], topic: string): Promise<string> {
  await mkdir(WORKDIR, { recursive: true });

  const segmentPaths: string[] = [];
  for (const [index, clip] of clips.entries()) {
    const rawPath = path.join(WORKDIR, `raw-${index}.mp4`);
    const segmentPath = path.join(WORKDIR, `segment-${index}.mp4`);
    await downloadClip(clip, rawPath);
    await renderSegment(rawPath, segmentPath, index + 1, clip.title);
    segmentPaths.push(segmentPath);
  }

  const outputPath = path.join(WORKDIR, `top5-${topic}-${Date.now()}.mp4`);
  await concatSegments(segmentPaths, outputPath);
  return outputPath;
}

export async function cleanupWorkdir(): Promise<void> {
  await rm(WORKDIR, { recursive: true, force: true });
}
