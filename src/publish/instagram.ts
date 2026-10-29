import axios from "axios";

interface PublishParams {
  accessToken: string;
  businessAccountId: string;
  apiVersion: string;
  videoUrl: string;
  caption: string;
}

const POLL_INTERVAL_MS = 5_000;
const MAX_POLL_ATTEMPTS = 24; // ~2 minutes

/**
 * Publishes a Reel to an Instagram Business/Creator account via the
 * Graph API's two-step container flow:
 *   1. Create a media container from a publicly reachable video URL.
 *   2. Poll until Instagram finishes processing it, then publish it.
 *
 * Requires a Meta App with the `instagram_content_publish` permission and
 * a long-lived access token for the linked IG business account.
 */
export async function publishReel({
  accessToken,
  businessAccountId,
  apiVersion,
  videoUrl,
  caption,
}: PublishParams): Promise<string> {
  const graphBase = `https://graph.facebook.com/${apiVersion}`;

  const authHeaders = { Authorization: `Bearer ${accessToken}` };

  const containerResponse = await axios.post(
    `${graphBase}/${businessAccountId}/media`,
    new URLSearchParams({ media_type: "REELS", video_url: videoUrl, caption }),
    { headers: authHeaders },
  );
  const containerId: string = containerResponse.data.id;

  await waitUntilReady(graphBase, containerId, authHeaders);

  const publishResponse = await axios.post(
    `${graphBase}/${businessAccountId}/media_publish`,
    new URLSearchParams({ creation_id: containerId }),
    { headers: authHeaders },
  );

  return publishResponse.data.id;
}

async function waitUntilReady(
  graphBase: string,
  containerId: string,
  authHeaders: Record<string, string>,
): Promise<void> {
  for (let attempt = 0; attempt < MAX_POLL_ATTEMPTS; attempt++) {
    const statusResponse = await axios.get(`${graphBase}/${containerId}`, {
      params: { fields: "status_code" },
      headers: authHeaders,
    });
    const status = statusResponse.data.status_code;

    if (status === "FINISHED") return;
    if (status === "ERROR" || status === "EXPIRED") {
      throw new Error(`Instagram failed to process the reel container: ${status}`);
    }
    await sleep(POLL_INTERVAL_MS);
  }
  throw new Error("Timed out waiting for Instagram to process the reel container");
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
