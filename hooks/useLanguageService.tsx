import { useState } from 'react';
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
