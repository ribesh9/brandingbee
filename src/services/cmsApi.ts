import type { ContentAsset, InquiryPayload } from "../types/site";

const CMS_BASE = (import.meta.env.VITE_CMS_API_URL || "").replace(/\/$/, "");
const FORMSPREE_URL = (import.meta.env.VITE_FORMSPREE_ENDPOINT || "").trim();

interface PayloadAssetDoc {
  id: string;
  title: string;
  clientName?: string | { name?: string };
  category?: string;
  file?: {
    url?: string;
    filename?: string;
    mimeType?: string;
  };
}

export async function fetchContentAssetsFromCMS(): Promise<ContentAsset[] | null> {
  if (!CMS_BASE) return null;
  try {
    const res = await fetch(`${CMS_BASE}/api/content-assets?depth=1&limit=100`);
    if (!res.ok) return null;
    const data = (await res.json()) as { docs?: PayloadAssetDoc[] };
    if (!Array.isArray(data.docs)) return null;

    return data.docs.map((item) => {
      const rawUrl = item.file?.url || "";
      const image = rawUrl.startsWith("http") ? rawUrl : `${CMS_BASE}${rawUrl}`;
      const ext = (item.file?.mimeType?.split("/")[1] || "IMG").toUpperCase();
      const client =
        typeof item.clientName === "string"
          ? item.clientName
          : item.clientName?.name || "Branding Bee";

      return {
        id: item.id,
        clientName: client,
        title: item.title,
        category: item.category || "Festival Graphics",
        format: ext,
        filename: item.file?.filename || `${item.id}.png`,
        image,
      };
    });
  } catch {
    return null;
  }
}

// Optional: upload directly from your frontend using a logged-in team JWT token
export async function uploadAssetToCMS(params: {
  file: File;
  clientName: string;
  title: string;
  category: string;
  token: string;
}): Promise<boolean> {
  if (!CMS_BASE) return false;

  // Step 1: Upload raw image file to Payload's media collection
  const formData = new FormData();
  formData.append("file", params.file);
  const mediaRes = await fetch(`${CMS_BASE}/api/media`, {
    method: "POST",
    headers: { Authorization: `JWT ${params.token}` },
    body: formData,
  });
  if (!mediaRes.ok) return false;
  const mediaJson = (await mediaRes.json()) as { doc?: { id: string } };
  const mediaId = mediaJson.doc?.id;
  if (!mediaId) return false;

  // Step 2: Create the content-assets entry linked to that media file
  const assetRes = await fetch(`${CMS_BASE}/api/content-assets`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `JWT ${params.token}`,
    },
    body: JSON.stringify({
      clientName: params.clientName,
      title: params.title,
      category: params.category,
      file: mediaId,
    }),
  });
  return assetRes.ok;
}

export async function submitInquiry(payload: InquiryPayload): Promise<"cms" | "formspree" | "mailto"> {
  if (CMS_BASE) {
    try {
      const res = await fetch(`${CMS_BASE}/api/inquiries`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (res.ok) return "cms";
    } catch {
      // fall through
    }
  }

  if (FORMSPREE_URL) {
    try {
      const res = await fetch(FORMSPREE_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify(payload),
      });
      if (res.ok) return "formspree";
    } catch {
      // fall through
    }
  }

  return "mailto";
}