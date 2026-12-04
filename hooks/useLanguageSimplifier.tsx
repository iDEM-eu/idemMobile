import { Alert } from "react-native";
import Toast from "react-native-root-toast";
import axios from "axios";
import { useCallback, useContext } from "react";
import { franc } from "franc";
import { useCapitoService } from "@hooks/useCapitoService";
import { DEFAULT_IDEM_ENDPOINT, useSimplifierSettings } from "@context/SimplifierContextProvider";
import { I18nContext } from "@app/_layout";

const trimMessage = (message: string) => {
  return message.length > 5300 ? message.substring(0, 5300) : message;
};

const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));
const NO_CACHE_HEADERS = {
  "Cache-Control": "no-cache, no-store, max-age=0, must-revalidate",
  Pragma: "no-cache",
  Expires: "0",
};

const requestNonce = () => ({ _t: Date.now() });

const normalizeLang = (value?: string | null) => {
  if (!value) return null;
  const short = value.trim().toLowerCase().split(/[-_]/)[0];
  return ["en", "es", "it", "ca"].includes(short) ? short : null;
};

const detectLangFromText = (text: string) => {
  const code = franc(text || "");
  const mapping: Record<string, string> = {
    cat: "ca",
    spa: "es",
    eng: "en",
    ita: "it",
  };
  return mapping[code] || "en";
};

const decodeUnicodeEscapes = (value: string | null | undefined) => {
  if (!value) return value;
  if (!/\\u[0-9a-fA-F]{4}/.test(value) && !/\\[nrt"\\]/.test(value)) {
    return value;
  }
  try {
    const safe = value.replace(/\\/g, "\\\\").replace(/"/g, '\\"');
    return JSON.parse(`"${safe}"`);
  } catch {
    return value;
  }
};

const extractSimplifiedText = (payload: any): string | null => {
  if (!payload) return null;
  if (typeof payload === "string") return decodeUnicodeEscapes(payload);
  if (payload.simplified_text) return decodeUnicodeEscapes(payload.simplified_text);

  if (Array.isArray(payload.simplified_paragraphs) && payload.simplified_paragraphs.length > 0) {
    const sortedParas = [...payload.simplified_paragraphs].sort((a: any, b: any) => {
      const ai = typeof a?.paragraph_index === "number" ? a.paragraph_index : 0;
      const bi = typeof b?.paragraph_index === "number" ? b.paragraph_index : 0;
      return ai - bi;
    });
    const paraText = sortedParas
      .map((para: any) => decodeUnicodeEscapes(para?.simplified_paragraph) || "")
      .filter((part: string) => part.trim().length > 0)
      .join("\n\n")
      .trim();
    if (paraText) {
      return paraText;
    }
  }

  if (Array.isArray(payload.sentences) && payload.sentences.length > 0) {
    const sorted = [...payload.sentences].sort((a: any, b: any) => {
      const ai = typeof a?.index === "number" ? a.index : 0;
      const bi = typeof b?.index === "number" ? b.index : 0;
      return ai - bi;
    });
    const parts = sorted
      .map((sentence: any) => {
        if (typeof sentence === "string") {
          return decodeUnicodeEscapes(sentence);
        }
        return (
          decodeUnicodeEscapes(sentence?.translated) ||
          decodeUnicodeEscapes(sentence?.simplified) ||
          decodeUnicodeEscapes(sentence?.simplified_sentence) ||
          decodeUnicodeEscapes(sentence?.simplified_text) ||
          decodeUnicodeEscapes(sentence?.content) ||
          decodeUnicodeEscapes(sentence?.original) ||
          ""
        );
      })
      .filter((part: string) => part.trim().length > 0);

    if (parts.length > 0) {
      const joined = parts.join(" ").replace(/\s+/g, " ").trim();
      return joined || null;
    }
  }

  if (payload.resolved_text) return decodeUnicodeEscapes(payload.resolved_text);
  if (payload.simplified_sentence) return decodeUnicodeEscapes(payload.simplified_sentence);
  if (payload.simplified) return decodeUnicodeEscapes(payload.simplified);
  if (payload.content) return decodeUnicodeEscapes(payload.content);

  return null;
};

const hasRefusalText = (payload: any) => {
  const texts: string[] = [];
  if (!payload) return false;
  const pushIf = (value: any) => {
    if (typeof value === "string" && value.trim()) {
      texts.push(value);
    }
  };
  pushIf(payload.resolved_text);
  pushIf(payload.simplified_sentence);
  pushIf(payload.simplified_text);
  pushIf(payload.simplified);
  pushIf(payload.content);
  if (Array.isArray(payload.sentences)) {
    payload.sentences.forEach((sentence: any) => {
      pushIf(sentence?.simplified);
      pushIf(sentence?.translated);
      pushIf(sentence?.content);
    });
  }

  const normalized = texts.map((t) => t.toLowerCase());
  const refusalPhrases = [
    "no puedo proporcionar",
    "no puedo ayudar",
    "no puedo ofrecer",
    "no puedo asistir",
    "no puedo proporcionar ayuda",
    "no puedo proporcionar información",
    "no puedo proporcionar orientaci",
    "por favor, la siguiente oración simplificada es",
    "i can't provide",
    "i cannot provide",
    "i can't help",
    "i cannot help",
  ];

  return normalized.some((text) => refusalPhrases.some((phrase) => text.includes(phrase)));
};

export const useLanguageSimplifier = () => {
  const { settings } = useSimplifierSettings();
  const { capitoSimplify, capitoAssistanceScores } = useCapitoService();
  const { i18n } = useContext(I18nContext) || {} as I18nType;

  const normalizeBaseUrl = useCallback(
    (custom?: string) => {
      const raw = (custom || settings.idemEndpoint || DEFAULT_IDEM_ENDPOINT).trim();
      let normalized = raw.replace(/\/+$/, "");
      normalized = normalized.replace(/\/api$/i, "").replace(/\/api\/$/i, "");
      return normalized || DEFAULT_IDEM_ENDPOINT;
    },
    [settings.idemEndpoint]
  );

  const buildBaseUrl = () => normalizeBaseUrl();

  const checkIdemHealth = useCallback(
    async (customBase?: string) => {
      const base = normalizeBaseUrl(customBase);
      console.log("[Simplifier] Health check base:", base);
      const candidates = [
        `${base}/api/health`,
        `${base}/api/health/`,
        `${base}/health`,
        `${base}/health/`,
      ];
      let lastError: any = null;
      for (const url of candidates) {
        try {
          console.log("[Simplifier] Health check try:", url);
          const response = await axios.get(url, {
            timeout: 10000,
            headers: NO_CACHE_HEADERS,
            params: requestNonce(),
          });
          if (response.status === 200 && (response.data?.status === "ok" || response.data?.status === "OK" || !response.data)) {
            console.log("[Simplifier] Health check OK at", url);
            return true;
          }
        } catch (error: any) {
          lastError = error;
        }
      }
      if (lastError) {
        const status = lastError?.response?.status;
        console.warn("iDEM health check failed:", status, lastError?.response?.data || lastError.message);
      }
      return false;
    },
    [normalizeBaseUrl]
  );

  const pollIdemResult = async (jobId: string | number) => {
    const baseUrl = buildBaseUrl();
    const pollUrls = [
      `${baseUrl}/api/process_sentence/${jobId}`,
      `${baseUrl}/api/process_sentence?id=${jobId}`,
    ];

    for (let attempt = 0; attempt < 3; attempt += 1) {
      for (const url of pollUrls) {
        try {
          const response = await axios.get(url, {
            headers: NO_CACHE_HEADERS,
            params: requestNonce(),
          });
          if (response.status === 202) {
            break;
          }
          const simplified = extractSimplifiedText(response.data);
          if (simplified) {
            return simplified;
          }
        } catch (error: any) {
          console.error("Error polling iDEM simplifier:", error?.response?.data || error.message);
        }
      }
      await delay(1200);
    }

    return null;
  };

  const callIdemSimplifier = async (text: string, locale: string, proficiency: string) => {
    const baseUrl = buildBaseUrl();
    console.log("[Simplifier] Using iDEM base:", baseUrl);
    const targetLang = normalizeLang(locale) || "en";
    const lang = detectLangFromText(text) || targetLang || "en";
    console.log("[Simplifier] iDEM lang:", lang);
    console.log("[Simplifier] iDEM target_lang:", targetLang);
    try {
      const payload = {
        text: trimMessage(text),
        lang,
        target_lang: targetLang,
        proficiency,
      };
      console.log("[Simplifier] iDEM payload:", {
        lang: payload.lang,
        target_lang: payload.target_lang,
        proficiency: payload.proficiency,
        text_len: payload.text.length,
        text_preview: payload.text.slice(0, 200),
      });
      const response = await axios.post(
        `${baseUrl}/api/process_sentences`,
        payload,
        {
          headers: {
            "Content-Type": "application/json",
            ...NO_CACHE_HEADERS,
          },
          params: requestNonce(),
        }
      );
      console.log("[Simplifier] iDEM response:", response?.data);
      if (hasRefusalText(response?.data)) {
        console.warn("[Simplifier] iDEM refusal detected.");
        Toast.show(
          i18n?.("simplifier_idem_refusal_toast") ||
            "iDEM returned a refusal response for this text.",
          {
          duration: Toast.durations.LONG,
          backgroundColor: "#d32f2f",
          textColor: "#fff",
          }
        );
      }

      const immediate = extractSimplifiedText(response.data);
      if (immediate) {
        return immediate;
      }

      const processId = response.data?.process_id ?? response.data?.job_id ?? response.data?.id;
      if (processId !== undefined && processId !== null) {
        const polled = await pollIdemResult(processId);
        if (polled) {
          return polled;
        }
      }
    } catch (error: any) {
      console.error("iDEM simplifier error:", error?.response?.data || error.message);
    }
    return null;
  };

  const warmupIdem = useCallback(
    async (customBase?: string) => {
      const baseUrl = normalizeBaseUrl(customBase);
      const payload = {
        text: "The theory of relativity",
        lang: "en",
        target_lang: "en",
        proficiency: "a2",
      };

      try {
        console.log("[Simplifier] Silent iDEM warm-up:", baseUrl);
        await axios.post(`${baseUrl}/api/process_sentences`, payload, {
          headers: {
            "Content-Type": "application/json",
            ...NO_CACHE_HEADERS,
          },
          params: requestNonce(),
          timeout: 15000,
        });
      } catch (error: any) {
        console.warn(
          "[Simplifier] Silent iDEM warm-up failed:",
          error?.response?.status || error?.message || error
        );
      }
    },
    [normalizeBaseUrl]
  );

  const runCapitoSimplifier = async (text: string, locale: string, proficiency: string) => {
    const response = await capitoSimplify(trimMessage(text), locale, proficiency);
    if (response?.error === "capito_quota") {
      Toast.show(
        i18n?.("capito_quota_toast") || "Capito quota reached. Falling back to original text.",
        {
          duration: Toast.durations.LONG,
          backgroundColor: "#d32f2f",
          textColor: "#fff",
        }
      );
    }
    return response?.content || text;
  };

  const simplifyText = async (text: string, locale: string, proficiency: string) => {
    if (settings.provider === "idem") {
      console.log("[Simplifier] Provider=iDEM");
      const idemResult = await callIdemSimplifier(text, locale, proficiency);
      if (idemResult) {
        console.log("[Simplifier] iDEM succeeded");
        return idemResult;
      }
      console.warn("[Simplifier] iDEM failed, falling back to Capito.");
    }
    console.log("[Simplifier] Provider=Capito");
    const capitoResult = await runCapitoSimplifier(text, locale, proficiency);
    if (capitoResult) {
      console.log("[Simplifier] Capito succeeded");
    }
    if (!capitoResult) {
      Alert.alert(
        "Simplification Error",
        "We could not reach the selected simplifier. Please check the endpoint in Settings."
      );
    }
    return capitoResult;
  };

  const fetchScores = async (text: string, locale: string) => {
    return capitoAssistanceScores(trimMessage(text), locale);
  };

  return {
    simplifyText,
    fetchScores,
    provider: settings.provider,
    idemEndpoint: settings.idemEndpoint,
    checkIdemHealth,
    warmupIdem,
  };
};
