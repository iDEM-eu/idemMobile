// VoiceContextProvider.tsx
import React, { PropsWithChildren, createContext, useContext } from "react";
import { useVoiceRecognition } from "@hooks/useVoiceRecognition";
import { LanguageContext } from "@context/LanguageContextProvider";

type VoiceCtxState = {
  results: string[];
  partialResults: string[];
  isRecording: boolean;
  transcript?: string;
  liveTranscript?: string;
};

type VoiceContextType = {
  voicestate: VoiceCtxState; // legacy key used by screens
  startRecognizing: (opts?: { resetTranscript?: boolean }) => Promise<void>;
  stopRecognizing: () => Promise<void>;
  resetState: () => void;
  isReady: boolean;
  setAutoRestartEnabled: (enabled: boolean) => void;
};

const VoiceContext = createContext<VoiceContextType | undefined>(undefined);

export const VoiceProvider = ({ children }: PropsWithChildren<{}>) => {
  const { language } = useContext(LanguageContext) || {};
  const resolvedLanguage =
    language && language.includes("-")
      ? language
      : {
          en: "en-US",
          es: "es-ES",
          ca: "ca-ES",
          it: "it-IT",
          de: "de-DE",
        }[language ?? "en"] ?? "en-US";
  const voice = useVoiceRecognition(resolvedLanguage);

  const startRecognizing = async (opts?: { resetTranscript?: boolean }) => {
    console.log("[Voice] startRecognizing language:", resolvedLanguage);
    await voice.safeStartRecognizing(Boolean(opts?.resetTranscript));
  };

  const value: VoiceContextType = {
    voicestate: {
      isRecording: voice.voiceState.isRecording,
      transcript: voice.voiceState.transcript,
      liveTranscript: voice.voiceState.liveTranscript, // 👈 realtime text
      results: [],          // kept for shape-compat
      partialResults: [],   // kept for shape-compat
    },
    startRecognizing,
    stopRecognizing: voice.stopRecognizing,
    resetState: voice.resetState,
    isReady: true,
    setAutoRestartEnabled: voice.setAutoRestartEnabled,
  };

  return <VoiceContext.Provider value={value}>{children}</VoiceContext.Provider>;
};

export const useVoice = () => {
  const ctx = useContext(VoiceContext);
  if (!ctx) throw new Error("useVoice must be used within a VoiceProvider");
  return ctx;
};
