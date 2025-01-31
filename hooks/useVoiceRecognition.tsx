import { useState, useEffect, useCallback, useRef, useContext } from "react";
import Voice from "@react-native-voice/voice";
import { LanguageContext } from '@context/LanguageContextProvider'; // Adjust the path as needed
export const useVoiceRecognition = () => {
  const [voicestate, setVoiceState] = useState({
    results: [],
    partialResults: [],
    isRecording: false,
  });
  const [isReady, setIsReady] = useState(false); // Add isReady state
  const [isResetting, setIsResetting] = useState(false); // Add isResetting state
  const stopInitiated = useRef(false); // Tracks if stop was manually initiated
  const { language } = useContext(LanguageContext); // Access the current language from context
  const onSpeechStart = useCallback(() => {
    console.log("onSpeechStart");
    setVoiceState((prevState) => ({ ...prevState, isRecording: true }));
    stopInitiated.current = false; // Reset on new speech start
  }, []);

  const onSpeechResults = useCallback((e: any) => {
    setVoiceState((prevState) => ({
      ...prevState,
      results: e.value ?? [],
    }));
  }, []);

  const onSpeechEnd = useCallback(() => {
    console.log("onSpeechEnd");
    if (stopInitiated.current) {
      console.log("we have initiated a stop");
      setVoiceState((prevState) => ({ ...prevState, isRecording: false }));
    } else {
      console.log("!stopInitiated.current " + stopInitiated.current);
      setVoiceState((prevState) => ({ ...prevState, isRecording: false }));
    }
  }, []);

  const onSpeechPartialResults = useCallback((e: any) => {
    setVoiceState((prevState) => ({
      ...prevState,
      partialResults: e.value ?? [],
    }));
  }, []);

  const onSpeechError = useCallback(
    (e: any) => {
      console.error("onSpeechError", e.error);
      if (e.error.code === "7" && !stopInitiated.current) {
        console.log("Restarting recognition due to no match.");
        //startRecognizing();
      }
      setVoiceState((prevState) => ({ ...prevState, isRecording: false }));
    },
    []
  );

  useEffect(() => {
    Voice.onSpeechStart = onSpeechStart;
    Voice.onSpeechResults = onSpeechResults;
    Voice.onSpeechPartialResults = onSpeechPartialResults;
    Voice.onSpeechEnd = onSpeechEnd;
    Voice.onSpeechError = onSpeechError;

    return () => {
      Voice.destroy().then(Voice.removeAllListeners);
    };
  }, [
    onSpeechStart,
    onSpeechResults,
    onSpeechPartialResults,
    onSpeechEnd,
    onSpeechError,
  ]);

  const startRecognizing = useCallback(async () => {
    stopInitiated.current = false; // Ensure flag is reset when starting
    console.log("startRecognizing");
    setVoiceState((prevState) => ({
      ...prevState,
      results: [],
      partialResults: [],
    }));
    let currentlang = language;
    if(currentlang === "ca")
    {
      currentlang = "es-ES";
    }
    try {
      await Voice.start(currentlang);
    } catch (e) {
      console.error("startRecognizing error", e);
    }
  }, []);

  const stopRecognizing = useCallback(async () => {
    stopInitiated.current = true; // Set flag on manual stop
    //console.log("stopRecognizing " + stopInitiated.current);
    try {
      await Voice.stop();
    } catch (e) {
      console.error("stopRecognizing error", e);
    }
  }, []);

  const resetState = useCallback(() => {
   // console.log("RESET STATE");
    setIsResetting(true); // Start reset process
    setVoiceState({
      results: [],
      partialResults: [],
      isRecording: false,
    });
  }, []);

  useEffect(() => {
    if (isResetting && voicestate.partialResults.length === 0 && voicestate.results.length === 0) {
      //console.log("isReady set to true");
      setIsReady(true); // Set isReady to true when partialResults and results are both empty
      setIsResetting(false); // Reset the isResetting flag
    }
  }, [isResetting, voicestate.partialResults, voicestate.results]);

  return {
    voicestate,
    startRecognizing,
    stopRecognizing,
    resetState,
    isReady // Expose isReady
  };
};
