/*import { useState } from 'react';
import { franc } from 'franc';
import { useCapitoService } from '@hooks/useCapitoService';

export const useLanguageService = () => {
  const [isTranslating, setIsTranslating] = useState(false);
  const [isSimplifying, setIsSimplifying] = useState(false);
  const { capitoSimplify, capitoAssistanceScores } = useCapitoService();

  const detectLanguage = (text) => {
    const langCode = franc(text);
    const languageMapping = {
      'cat': 'ca',
      'spa': 'es',
      'eng': 'en',
      'fra': 'fr',
      'und': 'en'
    };
    return languageMapping[langCode] || 'und';
  };

  const translateText = async (text, languageFrom) => {
    const removeHtmlTags = (text) => text.replace(/<\/?[^>]+(>|$)/g, "");
    text = removeHtmlTags(text);

    const blockSize = 500;
    const textBlocks = [];
    for (let i = 0; i < text.length; i += blockSize) {
      textBlocks.push(text.substring(i, i + blockSize));
    }

    const translatedBlocks = await Promise.all(
      textBlocks.map(async (block) => {
        const apiUrl = `https://api.mymemory.translated.net/get?q=${block}&langpair=${languageFrom}|en`;
        const response = await fetch(apiUrl);
        const data = await response.json();
        return data.responseData.translatedText;
      })
    );

    return translatedBlocks.join(' ');
  };

  const translate = async (text) => {
    const detectedLang = detectLanguage(text);
    const translatedText = await translateText(text, detectedLang);
    return { detectedLang, translatedText };
  };

  const simplify = async (text, proficiency) => {
    const detectedLanguage = detectLanguage(text);
    const simplifiedText = await capitoSimplify(text, detectedLanguage === 'und' ? 'en' : detectedLanguage, proficiency);
    return simplifiedText.content;
  };

  const handleTranslate = async (id, title, body, setTranslatedItems) => {
    setIsTranslating(true);
    try {
      const { detectedLang: detectedLangTitle, translatedText: translatedTitle } = await translate(title);
      const { detectedLang: detectedLangBody, translatedText: translatedBody } = await translate(body);

      setTranslatedItems((prev) => ({
        ...prev,
        [id]: {
          translatedTitle,
          translatedBody,
        },
      }));
    } catch (error) {
      console.error("Translation failed:", error);
    } finally {
      setIsTranslating(false);
    }
  };

  const handleSimplify = async (id, level, description, setSimplifiedItems) => {
    setIsSimplifying(true);
    try {
      const simplifiedBody = await simplify(description, level);
      setSimplifiedItems((prev) => ({
        ...prev,
        [id]: {
          simplifiedBody,
        },
      }));
    } catch (error) {
      console.error('Error simplifying text:', error);
    } finally {
      setIsSimplifying(false);
    }
  };

  return {
    isTranslating,
    isSimplifying,
    detectLanguage,
    handleTranslate,
    handleSimplify,
    translate,
    simplify,
    calculateTtlScore: async (text) => {
      try {
        const score = await capitoAssistanceScores(text, "en");
        return 100 - Math.ceil((score.a1.combined + score.a2.combined + score.b1.combined) / 3);
      } catch (e) {
        console.error(e);
        return 0;
      }
    },
  };
};
*/
import { useState, useContext } from "react";
import { franc } from "franc";
import { useLanguageSimplifier } from "@hooks/useLanguageSimplifier";
import { usePlatformContext } from "@context/PlatformContextProvider";
import Constants from "expo-constants";
import { LanguageContext } from "@context/LanguageContextProvider";

export const useLanguageService = () => {
  const [isTranslating, setIsTranslating] = useState(false);
  const [isSimplifying, setIsSimplifying] = useState(false);
  const { simplifyText: simplifyWithProvider, fetchScores, provider } = useLanguageSimplifier();
  const { language } = useContext(LanguageContext) || {};
  const { selectedPlatform } = usePlatformContext();
  const deeplApiKey = (Constants?.expoConfig as any)?.extra?.deeplApiKey || "";

  const platformLanguageHint = (() => {
    const label = selectedPlatform?.label?.toLowerCase() || "";
    if (label.includes("bologna")) return "it";
    if (label.includes("barcelona")) return "ca";
    return null;
  })();

  const detectLanguage = (text) => {
    const langCode = franc(text);
    const languageMapping = {
      cat: "ca",
      spa: "es",
      eng: "en",
      fra: "fr",
      ita: "it",
      und: "en",
    };
    const detected = languageMapping[langCode] || "und";
    if (platformLanguageHint === "it" && (detected === "und" || detected === "ca")) {
      return "it";
    }
    if (platformLanguageHint === "ca" && detected === "und") {
      return "ca";
    }
    return detected;
  };

  const normalizeTargetLang = (value?: string | null) => {
    if (!value) return null;
    const short = value.trim().toLowerCase().split(/[-_]/)[0];
    return ["en", "es", "it", "ca"].includes(short) ? short : null;
  };

  /*const translateText = async (text, fromLang, toLang) => {
    const removeHtmlTags = (text) => text.replace(/<\/?[^>]+(>|$)/g, "");
    text = removeHtmlTags(text);

    const blockSize = 500;
    const textBlocks = [];
    for (let i = 0; i < text.length; i += blockSize) {
      textBlocks.push(text.substring(i, i + blockSize));
    }

    const translatedBlocks = await Promise.all(
      textBlocks.map(async (block) => {
        const apiUrl = `https://api.mymemory.translated.net/get?q=${block}&langpair=${fromLang}|${toLang}`;
        const response = await fetch(apiUrl);
        const data = await response.json();
        return data.responseData.translatedText;
      })
    );

    return translatedBlocks.join(" ");
  };*/
  const translateText = async (text, fromLang, toLang = "en", skipCatalanTwoStep = false) => {
    try {
      if (!text || !fromLang) {
        console.error("❌ Missing required parameters: text or fromLang.");
        return text; // Return original text if input is missing
      }
  
      // **Skip translation if source and target languages are the same**
      if (fromLang === toLang) {
        console.log(`⚡ Skipping translation: ${fromLang} to ${toLang} is unnecessary.`);
        return text;
      }
  
      console.log(`🌍 Translating from ${fromLang} to ${toLang}`);
  
      // Function to remove HTML tags
      const removeHtmlTags = (text) => text.replace(/<\/?[^>]+(>|$)/g, "");
      text = removeHtmlTags(text);
  
      // Split text into chunks if too long
      const blockSize = 500;
      const textBlocks = [];
      for (let i = 0; i < text.length; i += blockSize) {
        textBlocks.push(text.substring(i, i + blockSize));
      }
  
      const translatedBlocks: string[] = [];

      const normalizeTranslated = (val: string) => {
        if (!val) return val;
        const collapsed = val.replace(/%\s+/g, "%").replace(/\+/g, " ");
        if (/%[0-9a-fA-F]{2}/.test(collapsed)) {
          try {
            return decodeURIComponent(collapsed);
          } catch {
            // fall through to collapsed
          }
        }
        return collapsed;
      };
      // Special two-step for Catalan: ca -> es (MyMemory) -> target (DeepL if available)
      if (fromLang === "ca" && toLang !== "ca" && !skipCatalanTwoStep) {
        try {
          console.log("🔀 Catalan two-step: ca -> es");
          const intermediate = await translateText(text, "ca", "es", true); // recurse without re-entering two-step
          const finalLang = toLang || "en";
          // After getting Spanish, try DeepL (supported) or fallback MyMemory again
          try {
            const dlRes = await fetch("https://api-free.deepl.com/v2/translate", {
              method: "POST",
              headers: {
                "Content-Type": "application/x-www-form-urlencoded",
                Authorization: `DeepL-Auth-Key ${deeplApiKey}`,
              },
              body: `text=${encodeURIComponent(intermediate)}&target_lang=${finalLang.toUpperCase()}&source_lang=ES`,
            });
            if (dlRes.ok) {
              const dlData = await dlRes.json();
              const dlText = dlData?.translations?.[0]?.text;
              if (dlText) {
                const normalized = removeHtmlTags(dlText);
                console.log(`✅ DeepL (es -> ${finalLang}) success: ${normalized}`);
                return normalized;
              }
            } else {
              console.warn("⚠️ DeepL (es->target) failed:", dlRes.status);
            }
          } catch (e) {
            console.warn("⚠️ DeepL (es->target) error, falling back to MyMemory:", e);
          }
          // Fallback if DeepL es->target fails
          return intermediate;
        } catch (e) {
          console.warn("⚠️ Catalan two-step failed, continuing:", e);
        }
      }

      // Try DeepL first if key is present
      if (deeplApiKey) {
        try {
          const deeplSupportedSources = new Set([
            "bg","cs","da","de","el","en","es","et","fi","fr","hu","id","it","ja",
            "ko","lt","lv","nb","nl","pl","pt","ro","ru","sk","sl","sv","tr","uk","zh"
          ]);

          const sourceForDeepl = deeplSupportedSources.has(fromLang) ? fromLang : "";
          if (!sourceForDeepl && fromLang && fromLang !== "und") {
            console.log(`ℹ️ DeepL: source ${fromLang} unsupported, using auto-detect`);
          }

          console.log(`🔵 DeepL: translating from ${fromLang} to ${toLang}`);
          const dlRes = await fetch("https://api-free.deepl.com/v2/translate", {
            method: "POST",
            headers: {
              "Content-Type": "application/x-www-form-urlencoded",
              Authorization: `DeepL-Auth-Key ${deeplApiKey}`,
            },
            body: `text=${encodeURIComponent(text)}&target_lang=${toLang.toUpperCase()}${
              sourceForDeepl ? `&source_lang=${sourceForDeepl.toUpperCase()}` : ""
            }`,
          });
          if (dlRes.ok) {
            const dlData = await dlRes.json();
            const dlText = dlData?.translations?.[0]?.text;
            if (dlText) {
              const normalized = removeHtmlTags(dlText);
              console.log(`✅ DeepL success: ${normalized}`);
              return normalized;
            }
          } else {
            console.warn("⚠️ DeepL failed with status:", dlRes.status);
          }
        } catch (e) {
          console.warn("⚠️ DeepL error, falling back to MyMemory:", e);
        }
      }

      // MyMemory per-block
      console.log(`🔁 MyMemory fallback: ${fromLang} -> ${toLang}`);
      for (const block of textBlocks) {
        try {
          const apiUrl = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(block)}&langpair=${fromLang}|${toLang}&de=e.keane@mac.ie`;
          const response = await fetch(apiUrl);
          const data = await response.json();

          if (data?.responseData?.translatedText) {
            translatedBlocks.push(normalizeTranslated(data.responseData.translatedText));
            console.log(`✅ MyMemory block translated`);
          } else {
            console.warn("⚠️ Translation API returned an unexpected response:", data);
            translatedBlocks.push(block);
          }
        } catch (error) {
          console.error("❌ Translation error:", error);
          translatedBlocks.push(block);
        }
      }

      // Join without additional decode/cleanup to avoid corrupting the output
      const translatedText = removeHtmlTags(translatedBlocks.join(" "));
      console.log(`✅ >>> Translated Text: ${translatedText}`);
      return translatedText;
    } catch (error) {
      console.error("❌ Error in translateText:", error);
      return text; // Return original text if error occurs
    }
  };
  const decodeHtmlEntities = (text) => {
    if (!text) return "";
  
    return text
      .replace(/&nbsp;/g, ' ')
      .replace(/&amp;/g, '&')
      .replace(/&quot;/g, '"')
      .replace(/&#39;/g, "'")
      .replace(/&lt;/g, '<')
      .replace(/&gt;/g, '>')
      .replace(/&hellip;/g, '…');
  };
  const cleanText = (text) => {
    if (!text) return "";
    const noTags = text.replace(/<\/?[^>]+(>|$)/g, ""); // remove HTML tags
    return decodeHtmlEntities(noTags); // decode basic entities
  };

  
  
  const handleTranslate = async (id, title, body, setTranslatedItems, targetLanguage = "en") => {
    setIsTranslating(true);
    try {
      const cleanedTitle = cleanText(title);
      const cleanedDesc= cleanText(body);
      // Detect language
      const langCodeTitle = detectLanguage(cleanedTitle);
      const langCodeBody = detectLanguage(cleanedDesc);
  
      console.log(`🔍 Detected title language: ${langCodeTitle}`);
      console.log(`🔍 Detected body language: ${langCodeBody}`);
  
      // If title language is 'und', fallback to body language
      const detectedLangTitle = langCodeTitle === "und" ? langCodeBody : langCodeTitle;
  
      // Avoid unnecessary translations
      const translatedTitle =
        detectedLangTitle === targetLanguage ? title : await translateText(cleanedTitle, detectedLangTitle, targetLanguage);
      const translatedBody =
        langCodeBody === targetLanguage ? body : await translateText(cleanedDesc, langCodeBody, targetLanguage);
  
      setTranslatedItems((prev) => ({
        ...prev,
        [id]: {
          translatedTitle,
          translatedBody,
        },
      }));
  
      console.log("✅ Translation complete!");
    } catch (error) {
      console.error("❌ Translation failed:", error);
    } finally {
      setIsTranslating(false);
    }
  };
  
  

  const handleSimplify = async (id, level, description, setSimplifiedItems) => {
    setIsSimplifying(true);
    try {
      const simplifiedBody = await simplify(description,null, level);
      setSimplifiedItems((prev) => ({
        ...prev,
        [id]: {
          simplifiedBody,
        },
      }));
    } catch (error) {
      console.error('Error simplifying text:', error);
    } finally {
      setIsSimplifying(false);
    }
  };
  /**
   * Simplify text using Capito.
   * If `language` is provided, it will be used instead of automatic detection.
   * @param {string} text - The input text to simplify.
   * @param {string} proficiency - The proficiency level for simplification.
   * @param {string} [language] - (Optional) If provided, this language will be used instead of automatic detection.
   * @returns {Promise<string>} - The simplified text.
   */
const simplify = async (text, language = null, proficiency) => {
  try {
    const detectedLanguage = detectLanguage(text);
    const preferredLanguage = language || detectedLanguage;
    const effectiveLanguage = detectedLanguage !== "und" ? detectedLanguage : preferredLanguage;
    const translateToEnglish = (effectiveLanguage === "ca" || effectiveLanguage === "it") && provider !== "idem";
    if (!translateToEnglish && (effectiveLanguage === "ca" || effectiveLanguage === "it")) {
      console.log(`🔤 Skipping pre-translation for ${effectiveLanguage} because provider=${provider}`);
    }

    let workingText = text;
    if (translateToEnglish) {
      console.log("Translating from " + effectiveLanguage + " to English before simplification...");
      workingText = await translateText(text, effectiveLanguage, "en");
    }

    const targetLanguage =
      provider === "idem"
        ? normalizeTargetLang(language) || effectiveLanguage
        : translateToEnglish
          ? "en"
          : effectiveLanguage;

    const simplifiedTextResponse = await simplifyWithProvider(
      workingText,
      targetLanguage,
      proficiency
    );

    if (!simplifiedTextResponse) {
      console.error("Unexpected simplifier response:", simplifiedTextResponse);
      return text;
    }

    let simplifiedText = simplifiedTextResponse;
    if (translateToEnglish) {
      console.log("Translating back from English to " + effectiveLanguage);
      simplifiedText = await translateText(simplifiedText, "en", effectiveLanguage);
    }
    if (provider === "idem" && targetLanguage && targetLanguage !== effectiveLanguage) {
      const detectedSimplifiedLang = detectLanguage(simplifiedText);
      if (detectedSimplifiedLang && detectedSimplifiedLang !== targetLanguage) {
        console.log(`🌍 Translating iDEM output from ${detectedSimplifiedLang} to ${targetLanguage}`);
        simplifiedText = await translateText(simplifiedText, detectedSimplifiedLang, targetLanguage);
        console.log(`✅ iDEM translated output (${targetLanguage}):`, simplifiedText);
      } else {
        console.log(`✅ iDEM output already in target (${targetLanguage})`);
      }
    }

    return simplifiedText;
  } catch (error) {
    console.error("Error simplifying text:", error);
    return text; // Return original text as a fallback
  }
};

  /**
   * Calculate TTL Score for text.
   * If `language` is provided, it will be used instead of automatic detection.
   * @param {string} text - The input text.
   * @param {string} [language] - (Optional) If provided, this language will be used instead of automatic detection.
   * @returns {Promise<number>} - The TTL Score.
   */
  const calculateTtlScore = async (text, language = null) => {
    try {
      let detectedLanguage = detectLanguage(text);
      if (detectedLanguage === "und" && language) {
        detectedLanguage = language;
      }
  
      // Translate if the detected language is Catalan or Italian before scoring
      if (detectedLanguage === "ca" || detectedLanguage === "it") {
        console.log(`Translating from ${detectedLanguage} to English before scoring...`);
        text = await translateText(text, detectedLanguage, "en");
        detectedLanguage = "en"; // Force English for scoring
      }
  
      // Fetch scores
      const scores = await fetchScores(text, detectedLanguage);
  
      // Ensure the API response contains expected properties
      if (!scores || !scores.a1 || !scores.a2 || !scores.b1) {
        console.error("Unexpected API response format:", scores);
        return { a1: { combined: 0 }, a2: { combined: 0 }, b1: { combined: 0 } };
      }
  
      // Return full response instead of just TTL score
      return scores;
    } catch (e) {
      console.error("Error fetching TTL score:", e);
      return { a1: { combined: 100 }, a2: { combined: 100 }, b1: { combined: 100 } }; // Prevent crashes
    }
  };
  
  

  return {
    isTranslating,
    isSimplifying,
    handleTranslate,
    handleSimplify,
    detectLanguage,
    translateText,
    simplify,
    calculateTtlScore,
  };
};
