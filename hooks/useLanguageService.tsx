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
import { useState } from "react";
import { franc } from "franc";
import { useCapitoService } from "@hooks/useCapitoService";

export const useLanguageService = () => {
  const [isTranslating, setIsTranslating] = useState(false);
  const [isSimplifying, setIsSimplifying] = useState(false);
  const { capitoSimplify, capitoAssistanceScores } = useCapitoService();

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
    return languageMapping[langCode] || "und";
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
  const translateText = async (text, fromLang, toLang = "en") => {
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
  
      // Perform parallel translation requests
      const translatedBlocks = await Promise.all(
        textBlocks.map(async (block) => {
          try {
            const apiUrl = `https://api.mymemory.translated.net/get?q=${block}&langpair=${fromLang}|${toLang}`;
            const response = await fetch(apiUrl);
            const data = await response.json();
  
            if (data.responseData && data.responseData.translatedText) {
              let translatedText = data.responseData.translatedText;
  
              // ✅ Safe decoding: Only decode if it's properly encoded
              try {
                translatedText = decodeURIComponent(translatedText);
              } catch (decodeError) {
                console.warn("⚠️ Decode failed, returning original translation:", decodeError);
              }
  
              return translatedText;
            } else {
              console.warn("⚠️ Translation API returned an unexpected response:", data);
              return block; // Fallback to original text if translation fails
            }
          } catch (error) {
            console.error("❌ Translation error:", error);
            return block; // Return original text on failure
          }
        })
      );
  
      const translatedText = removeHtmlTags(translatedBlocks.join(" "));
      console.log(`✅ >>> Translated Text: ${translatedText}`);
      return translatedText;
    } catch (error) {
      console.error("❌ Error in translateText:", error);
      return text; // Return original text if error occurs
    }
  };
  

  
  
  const handleTranslate = async (id, title, body, setTranslatedItems, targetLanguage = "en") => {
    setIsTranslating(true);
    try {
      // Detect the language of both title and body
      const detectedLangTitle = detectLanguage(title);
      const detectedLangBody = detectLanguage(body);
  
      console.log(`🔍 Detected title language: ${detectedLangTitle}`);
      console.log(`🔍 Detected body language: ${detectedLangBody}`);
  
      // Translate title and body while passing the detected language and target language
      const translatedTitle = await translateText(title, detectedLangTitle, targetLanguage);
      const translatedBody = await translateText(body, detectedLangBody, targetLanguage);
  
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
    let detectedLanguage = language || detectLanguage(text);
    let translatetrue =false;
    console.log('detected ' + detectedLanguage);
    // If text is in Catalan, translate to English first
    if ((detectedLanguage === "ca")|| (detectedLanguage === "it")) {
      console.log("Translating from " + detectedLanguage + " to English before simplification...");
      console.log(text);
      text = await translateText(text, detectedLanguage, "en");
     // detectedLanguage = "en"; // Force English for Capito
      translatetrue = true;
    }

    // Call Capito API
    const response = await capitoSimplify(text, translatetrue ==true ? 'en' : detectedLanguage, proficiency);

    // Ensure response has valid data
    if (!response || !response.content) {
      console.error("Unexpected Capito API response:", response);
      return text; // Return the original text as a fallback
    }

    let simplifiedText = response.content;
   // console.log(detectedLanguage + ' !!!!!!!!!!');
    // If original text was Catalan, translate back to Catalan
    if (translatetrue) {
      console.log("Translating back from English to " + detectedLanguage);
      simplifiedText = await translateText(simplifiedText, "en", detectedLanguage);
      console.log(simplifiedText);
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
      let detectedLanguage = language || detectLanguage(text);
  
      // Translate if the detected language is Catalan (ca)
      if (detectedLanguage === "ca") {
        console.log("Translating from Catalan to English before scoring...");
        text = await translateText(text, "ca", "en");
        detectedLanguage = "en"; // Force English for scoring
      }
  
      // Fetch scores
      const scores = await capitoAssistanceScores(text, detectedLanguage);
  
      // Ensure the API response contains expected properties
      if (!scores || !scores.a1 || !scores.a2 || !scores.b1) {
        console.error("Unexpected API response format:", scores);
        return { a1: { combined: 0 }, a2: { combined: 0 }, b1: { combined: 0 } };
      }
  
      // Return full response instead of just TTL score
      return scores;
    } catch (e) {
      console.error("Error fetching TTL score:", e);
      return { a1: { combined: 0 }, a2: { combined: 0 }, b1: { combined: 0 } }; // Prevent crashes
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

