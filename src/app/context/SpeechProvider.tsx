import React, { createContext, useContext, useState, useEffect } from "react";
import * as Speech from "expo-speech";

const SpeechContext = createContext(null);

export const SpeechProvider = ({ children }) => {
  const [isSpeaking, setIsSpeaking] = useState(false);

  const speak = async (text, language, onDone, onBoundary) => {
    if (!text) return;

    console.log("🎤 Requested Language:", language);

    // Fetch available voices
    const availableVoices = await Speech.getAvailableVoicesAsync();
    const voiceLanguages = availableVoices.map(voice => voice.language);

    console.log("🗣️ Available Voices:", voiceLanguages);

    let selectedLanguage = language;

    // ✅ PRIORITIZE English when "en" is requested
    if (language === "en") {
        if (voiceLanguages.includes("en-GB")) {
            selectedLanguage = "en-GB"; // Prefer British English
        } else if (voiceLanguages.includes("en-US")) {
            selectedLanguage = "en-US"; // Fallback to American English
        }
    } 
    // ✅ If requested language is NOT available, fallback logic applies
    else if (!voiceLanguages.includes(selectedLanguage)) {
        if (voiceLanguages.includes("ca")) {
            selectedLanguage = "ca"; // Use Catalan if available
        } else if (voiceLanguages.includes("es-ES")) {
            selectedLanguage = "es-ES"; // Use European Spanish if available
        } else if (voiceLanguages.includes("es-US")) {
            selectedLanguage = "es-US"; // Use Latin American Spanish if available
        } else if (voiceLanguages.includes("en-GB")) {
            selectedLanguage = "en-GB"; // Prefer British English
        } else {
            selectedLanguage = "en-US"; // Final fallback to American English
        }
    }

    console.log("✅ Using Language for Speech:", selectedLanguage);

    Speech.speak(text, {
        language: selectedLanguage,
        onDone: () => {
            console.log("✅ Speech has finished");
            setIsSpeaking(false);
            if (onDone) onDone();
        },
        onError: (error) => {
            console.error("❌ Speech error:", error);
            setIsSpeaking(false);
        },
        onBoundary: onBoundary || (() => {}), // Handle highlighting
    });

    setIsSpeaking(true);
};


  const stop = () => {
    console.log("⏹ Stopping speech...");
    Speech.stop();
    setIsSpeaking(false);
  };

  return (
    <SpeechContext.Provider value={{ speak, stop, isSpeaking }}>
      {children}
    </SpeechContext.Provider>
  );
};

export const useSpeech = () => useContext(SpeechContext);
