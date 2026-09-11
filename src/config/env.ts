import "dotenv/config";

function required(name: string, value: string | undefined): string {
  if (!value) {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return value;
}

export const env = {
  clipProviderBaseUrl: required(
    "CLIP_PROVIDER_BASE_URL",
    process.env.CLIP_PROVIDER_BASE_URL,
  ),
  clipProviderApiKey: process.env.CLIP_PROVIDER_API_KEY ?? "",

  storageUploadUrl: required("STORAGE_UPLOAD_URL", process.env.STORAGE_UPLOAD_URL),
  storageApiKey: process.env.STORAGE_API_KEY ?? "",
  storagePublicBaseUrl: required(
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
  topN: Number(process.env.TOP_N ?? "5"),
};
