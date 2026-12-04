import { useCallback, useEffect, useMemo } from "react";
import axios from "axios";
import { SHARED_COMMENTS_FILENAME, SHARED_COMMENTS_GIST_ID, SHARED_COMMENTS_GIST_TOKEN } from "@/config/sharedComments";

export type SharedComment = {
  id: string;
  proposalId: string;
  platformUrl?: string;
  platformLabel?: string;
  body: string;
  createdAt: string;
};

const DEFAULT_CONTENT = { comments: [] as SharedComment[] };
const GIST_API = "https://api.github.com/gists";

const normalizeUrl = (url?: string) => (url || "").replace(/\/+$/, "");

export const useSharedComments = () => {
  const isConfigured = useMemo(() => Boolean(SHARED_COMMENTS_GIST_ID && SHARED_COMMENTS_GIST_TOKEN), []);

  useEffect(() => {
    console.log(
      `[SharedComments] configured=${isConfigured} gistId=${SHARED_COMMENTS_GIST_ID ? "set" : "missing"} token=${SHARED_COMMENTS_GIST_TOKEN ? "set" : "missing"}`
    );
  }, [isConfigured]);

  const getHeaders = () => ({
    Authorization: `Bearer ${SHARED_COMMENTS_GIST_TOKEN}`,
    "Content-Type": "application/json",
  });

  const loadAll = useCallback(async (): Promise<SharedComment[]> => {
    if (!isConfigured) {
      console.warn("[SharedComments] not configured, skipping loadAll");
      return [];
    }
    try {
      const res = await axios.get(`${GIST_API}/${SHARED_COMMENTS_GIST_ID}`, {
        headers: getHeaders(),
      });
      const fileContent = res.data?.files?.[SHARED_COMMENTS_FILENAME]?.content;
      if (!fileContent) return [];
      const parsed = JSON.parse(fileContent);
      return Array.isArray(parsed?.comments) ? parsed.comments : [];
    } catch (error: any) {
      console.error(
        "Failed to load shared comments:",
        error?.response?.status,
        error?.response?.data || error.message
      );
      return [];
    }
  }, [isConfigured]);

  const saveAll = useCallback(async (comments: SharedComment[]) => {
    if (!isConfigured) return false;
    try {
      await axios.patch(
        `${GIST_API}/${SHARED_COMMENTS_GIST_ID}`,
        {
          files: {
            [SHARED_COMMENTS_FILENAME]: {
              content: JSON.stringify({ comments }, null, 2),
            },
          },
        },
        { headers: getHeaders() }
      );
      return true;
    } catch (error: any) {
      console.error(
        "Failed to save shared comments:",
        error?.response?.status,
        error?.response?.data || error.message
      );
      return false;
    }
  }, [isConfigured]);

  const fetchSharedComments = useCallback(async (proposalId: string, platformUrl?: string) => {
    const all = await loadAll();
    const targetUrl = normalizeUrl(platformUrl);
    const filtered = all.filter((c) => {
      const matchProposal = c.proposalId === proposalId;
      const matchPlatform =
        !targetUrl || normalizeUrl(c.platformUrl) === targetUrl;
      return matchProposal && matchPlatform;
    });
    console.log(
      `🧰 SharedComments: fetch proposalId=${proposalId}, platformUrl=${targetUrl} -> ${filtered.length} matches (total=${all.length})`
    );
    return filtered;
  }, [loadAll]);

  const appendSharedComment = useCallback(async (comment: SharedComment) => {
    if (!isConfigured) return { ok: false, reason: "not_configured" };
    const all = await loadAll();
    all.push({
      ...comment,
      platformUrl: normalizeUrl(comment.platformUrl),
    });
    const ok = await saveAll(all);
    console.log(
      `🧰 SharedComments: append proposalId=${comment.proposalId}, platformUrl=${normalizeUrl(
        comment.platformUrl
      )}, total now=${all.length}`
    );
    return { ok };
  }, [isConfigured, loadAll, saveAll]);

  return {
    isConfigured,
    fetchSharedComments,
    appendSharedComment,
  };
};
