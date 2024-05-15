import { useState, useEffect, useCallback, useRef } from "react";
import Voice from "@react-native-voice/voice";

export const useVoiceRecognition = () => {
    const [voicestate, setVoiceState] = useState({
        results: [],
        partialResults: [],
        isRecording: false,
    });
    const stopInitiated = useRef(false); // Tracks if stop was manually initiated

    const onSpeechStart = useCallback(() => {
        setVoiceState(prevState => ({ ...prevState, isRecording: true }));
        stopInitiated.current = false; // Reset on new speech start
    }, []);

    const onSpeechResults = useCallback((e) => {
        setVoiceState(prevState => ({
            ...prevState,
            results: e.value ?? [],
        }));
    }, []);

    const onSpeechEnd = useCallback(() => {
        if (!stopInitiated.current) {
            setVoiceState(prevState => ({ ...prevState, isRecording: false }));
        }
    }, []);

    const onSpeechPartialResults = useCallback((e) => {
        setVoiceState(prevState => ({
            ...prevState,
            partialResults: e.value ?? [],
        }));
    }, []);

    const onSpeechError = useCallback((e) => {
        console.error("onSpeechError", e.error);
        if (e.error.code === '7' && !stopInitiated.current) {
            console.log("Restarting recognition due to no match.");
            startRecognizing();
        }
        setVoiceState(prevState => ({ ...prevState, isRecording: false }));
    }, [startRecognizing]);

    useEffect(() => {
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
        stopInitiated.current = false; // Ensure flag is reset when starting
        try {
            await Voice.start("en-US");
        } catch (e) {
            console.error("startRecognizing error", e);
        }
    }, []);

    const stopRecognizing = useCallback(async () => {
        stopInitiated.current = true; // Set flag on manual stop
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
