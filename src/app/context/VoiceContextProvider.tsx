import React, { PropsWithChildren, createContext, useContext } from "react";
import { useVoiceRecognition } from "@hooks/useVoiceRecognition"; // adjust import as necessary

interface VoiceContextType {
  voicestate: {
    results: string[];
    partialResults: string[];
    isRecording: boolean;
  };
  startRecognizing: () => Promise<void>;
  stopRecognizing: () => Promise<void>;
  resetState: () => void;
  isReady: boolean;  // Add isReady to the context type
}

const VoiceContext = createContext<VoiceContextType | undefined>(undefined);

export const VoiceProvider = ({ children }: PropsWithChildren<{}>) => {
  const voice = useVoiceRecognition();
 // console.log("VoiceProvider");
  return (
    <VoiceContext.Provider value={voice}>
      {children}
    </VoiceContext.Provider>
  );
};

export const useVoice = () => {
  const context = useContext(VoiceContext);
  if (!context) {
    throw new Error("useVoice must be used within a VoiceProvider");
  }
  return context;
};
