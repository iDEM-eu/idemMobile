import { useState, useEffect, useCallback } from "react";
import Voice, { SpeechErrorEvent, SpeechResultsEvent } from "@react-native-voice/voice";
import { LogBox, Platform } from "react-native";

interface IState {
  results: string[];
  partialResults: string[];
  isRecording: boolean;
}

export const useVoiceRecognition = () => {
 // LogBox.ignoreLogs(['new NativeEventEmitter()']); // Ignore log notification by message
  const [voicestate, setVoiceState] = useState<IState>({
    results: [],
    partialResults: [],
    isRecording: false,
  });
  const resetState = useCallback(() => {
    setVoiceState({
      results: [],
      partialResults: [],
      isRecording: false,
    });
  }, [setVoiceState]);
  const onSpeechStart = useCallback(() => {
    console.log("Speech has started");
    setVoiceState(prevState => ({ ...prevState, isRecording: true }));
  }, []);
  

  
  const onSpeechResults = useCallback((e: SpeechResultsEvent) => {

    console.log("Final results: ", e.value);
    if(Platform.OS === "ios"){

      setVoiceState(prevState => ({
        ...prevState,
        results: e.value ?? [],
        // Remove setting `isRecording` to false here
      }));
    }
    else if(Platform.OS === "android"){
      setVoiceState(prevState => ({
        ...prevState,
        results: e.value ?? [], isRecording: false
        // Remove setting `isRecording` to false here
      }));
    }else{
      setVoiceState(prevState => ({
        ...prevState,
        results: e.value ?? [] ,isRecording: false
        // Remove setting `isRecording` to false here
      }));
    }

  }, []);
  
  const onSpeechEnd = useCallback(() => {
    console.log("Speech has ended");
    setVoiceState(prevState => ({ ...prevState, isRecording: false }));
  }, []);
  
  const onSpeechPartialResults = useCallback((e: SpeechResultsEvent) => {
    console.log("Partial results: ", e.value);
    setVoiceState(prevState => ({
      ...prevState,
      partialResults: e.value ?? []
      // Ensure `isRecording` remains true as speech is still ongoing
    }));
  }, []);

  const onSpeechError = useCallback((e: SpeechErrorEvent) => {
   // console.error("onSpeechError", e.error);
    setVoiceState(prevState => ({ ...prevState, isRecording: false }));
  }, []);
  useEffect(() => {
   // LogBox.ignoreLogs(['new NativeEventEmitter()']); // Ignore log notification by message
  }, []);
  useEffect(() => {
  //  LogBox.ignoreLogs(['new NativeEventEmitter']); // Ignore log notification by message
    Voice.onSpeechStart = onSpeechStart;
    Voice.onSpeechResults = onSpeechResults;
    Voice.onSpeechPartialResults = onSpeechPartialResults;
    Voice.onSpeechEnd = onSpeechEnd;
    Voice.onSpeechError = onSpeechError;

    return () => {
      Voice.destroy().then(Voice.removeAllListeners);
    };
  }, [onSpeechStart, onSpeechResults, onSpeechPartialResults, onSpeechEnd, onSpeechError]);

  const startRecognizing = useCallback(async () => {
   resetState();
    try {
      console.log("startRecognizing ");
      await Voice.start("en-US");
    } catch (e) {
      console.error("startRecognizing error", e);
    }
  }, []);

  const stopRecognizing = useCallback(async () => {
    try {
      await Voice.stop();
    } catch (e) {
      console.error("stopRecognizing error", e);
    }
  }, []);

  return {
    voicestate,
    startRecognizing,
    stopRecognizing,
  };
};
