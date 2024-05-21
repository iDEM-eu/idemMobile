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
        console.log("onSpeechStart");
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
        console.log("onSpeechEnd");
        if (stopInitiated.current) {
            console.log("we have intiated a stop");
            setVoiceState(prevState => ({ ...prevState, isRecording: false }));
        }else{
            console.log("!stopInitiated.current "  + stopInitiated.current);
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
        console.log("startRecognizing");
        try {
            await Voice.start("en-US");
        } catch (e) {
            console.error("startRecognizing error", e);
        }
    }, []);

    const stopRecognizing = useCallback(async () => {
        stopInitiated.current = true; // Set flag on manual stop
        console.log("stopRecognizing " + stopInitiated.current);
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
