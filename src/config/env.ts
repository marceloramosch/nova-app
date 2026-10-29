import "dotenv/config";

function required(name: string, value: string | undefined): string {
  if (!value) {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return value;
}

function requiredHttpsUrl(name: string, value: string | undefined): string {
  const v = required(name, value);
  let parsed: URL;
  try {
    parsed = new URL(v);
  } catch {
    throw new Error(`${name} must be a valid URL`);
  }
  if (parsed.protocol !== "https:") {
    throw new Error(`${name} must use https://`);
  }
  return v;
}

function parseTopN(value: string | undefined): number {
  const n = Number(value ?? "5");
  if (!Number.isInteger(n) || n < 1 || n > 20) {
    throw new Error("TOP_N must be an integer between 1 and 20");
  }
  return n;
}

export const env = {
  clipProviderBaseUrl: requiredHttpsUrl(
    "CLIP_PROVIDER_BASE_URL",
    process.env.CLIP_PROVIDER_BASE_URL,
  ),
  clipProviderApiKey: process.env.CLIP_PROVIDER_API_KEY ?? "",

  storageUploadUrl: requiredHttpsUrl("STORAGE_UPLOAD_URL", process.env.STORAGE_UPLOAD_URL),
  storageApiKey: process.env.STORAGE_API_KEY ?? "",
  storagePublicBaseUrl: requiredHttpsUrl(
    "STORAGE_PUBLIC_BASE_URL",
    process.env.STORAGE_PUBLIC_BASE_URL,
  ),

  igAccessToken: required("IG_ACCESS_TOKEN", process.env.IG_ACCESS_TOKEN),
  igBusinessAccountId: required(
    "IG_BUSINESS_ACCOUNT_ID",
    process.env.IG_BUSINESS_ACCOUNT_ID,
  ),
  graphApiVersion: process.env.GRAPH_API_VERSION ?? "v21.0",

  clipTopic: process.env.CLIP_TOPIC ?? "futbol",
  topN: parseTopN(process.env.TOP_N),
  allowedClipHosts: (process.env.ALLOWED_CLIP_HOSTS ?? "")
    .split(",")
    .map((h) => h.trim().toLowerCase())
    .filter(Boolean),
};
