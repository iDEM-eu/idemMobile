import React, { createContext, useContext, useState, useEffect } from "react";
import * as Speech from "expo-speech";

const SpeechContext = createContext(null);

export const SpeechProvider = ({ children }) => {
  const [isSpeaking, setIsSpeaking] = useState(false);
  const getAvailableVoices = async (retryCount = 10) => {
    let attempts = 0;
    let availableVoices = [];
  
    while (attempts < retryCount) {
      try {
        availableVoices = await Speech.getAvailableVoicesAsync();
        const voiceLanguages = availableVoices.map(voice => voice.language);
  
        console.log(`🗣️ Attempt ${attempts + 1}: Available Voices`, voiceLanguages);
  
        if (voiceLanguages.length > 0) {
          return voiceLanguages; // Return if voices are found
        }
      } catch (error) {
        console.error(`❌ Error fetching voices on attempt ${attempts + 1}:`, error);
      }
  
      attempts += 1;
      console.warn(`⚠️ No voices found, retrying... (${attempts}/${retryCount})`);
      await new Promise(resolve => setTimeout(resolve, 1000)); // Wait 1 second before retrying
    }
  
    console.warn("🚨 No available voices found after multiple attempts.");
    return []; // Return an empty array after retries
  };
  
  const speak = async (text, language, onDone, onBoundary) => {
    if (!text) return;
  
    console.log("🎤 Requested Language:", language);
  
    // Fetch available voices with retry logic
    const voiceLanguages = await getAvailableVoices();
  
    if (voiceLanguages.length === 0) {
      console.error("❌ No available voices for speech synthesis.");
      return;
    }
  
    let selectedLanguage = language;
  
    // ✅ PRIORITIZE English when "en" is requested
    if (language === "en") {
      if (voiceLanguages.includes("en-GB")) {
        selectedLanguage = "en-GB"; // Prefer British English
      } else if (voiceLanguages.includes("en-US")) {
        selectedLanguage = "en-US"; // Fallback to American English
      }
    } 
    // ✅ If requested language is NOT available, apply fallback logic
    else if (!voiceLanguages.includes(selectedLanguage)) {
      const languageFallbacks = ["ca", "es-ES", "es-US", "en-GB", "en-US"];
  
      selectedLanguage = languageFallbacks.find(lang => voiceLanguages.includes(lang)) || "en-US";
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
