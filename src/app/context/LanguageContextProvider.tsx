import React, { createContext, useState, useEffect, ReactNode } from "react";
import { getLocales } from 'expo-localization';
import { I18n } from 'i18n-js';
import translations from '@utils/translations';
import { Alert } from "react-native";

interface LanguageContextType {
  language: string;
  setLanguage: (lang: string) => void;
  i18nInstance: I18n;
}

export const LanguageContext = createContext<LanguageContextType | null>(null);

interface LanguageProviderProps {
  children: ReactNode;
  initialLanguage: string;
}

export const LanguageProvider = ({ children, initialLanguage }: LanguageProviderProps) => {
  const [language, setLanguage] = useState(initialLanguage);
  const [i18nInstance, setI18nInstance] = useState(() => {
    const i18n = new I18n(translations);
    i18n.locale = initialLanguage;
    i18n.enableFallback = true;
    return i18n;
  });

  // Update i18nInstance when the language state changes
  useEffect(() => {
    const i18n = new I18n(translations);
    i18n.locale = language;
    i18n.enableFallback = true;
    setI18nInstance(i18n);
      // Alert user to change keyboard if necessary
  /*Alert.alert(
    "Change Keyboard Language",
    `The app language is now set to ${language}. Please change your keyboard language to ${language === "es" ? "Spanish" : "English"} for a better experience.`
  );*/
    console.log("LanguageProvider: Current state language is", language);
  }, [language]);

  // Monitor system language changes
  useEffect(() => {
    let currentLocale = getLocales()[0]?.languageCode ?? "en";

    const checkLocaleChange = setInterval(() => {
      const newLocale = getLocales()[0]?.languageCode ?? "en";
      if (newLocale !== currentLocale) {
        currentLocale = newLocale;
        setLanguage(newLocale);
        console.log("System language changed to:", newLocale);
      }
    }, 5000);

    return () => clearInterval(checkLocaleChange);
  }, []);

  return (
    <LanguageContext.Provider value={{ language, setLanguage, i18nInstance }}>
      {children}
    </LanguageContext.Provider>
  );
};
