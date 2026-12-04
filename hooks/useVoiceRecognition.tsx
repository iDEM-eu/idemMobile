// useVoiceRecognition.ts (debug-instrumented)
import { useState, useRef, useEffect, useCallback } from "react";
import {
  default as Voice,
  SpeechErrorEvent,
  SpeechResultsEvent,
  SpeechStartEvent,
  SpeechPartialResultsEvent,
} from "@react-native-voice/voice";
import { Platform } from "react-native";

type VState = {
  isRecording: boolean;
  transcript: string;       // committed (final) text
  liveTranscript: string;   // committed + current partials
  error: SpeechErrorEvent["error"] | null;
};

const DEBUG = true;
const RESTART_AFTER_END_MS = 150;
const RESTART_AFTER_ERR_MS = 900;

// watchdog / timing
const PENDING_START_WATCHDOG_MS = 400;   // we expect onSpeechStart soon after Voice.start()
const EVENT_STALL_WARN_MS = 2500;        // warn if we're "recording" but nothing happens
const FIRST_AUTORESTART_CANCEL_WORKAROUND = true; // try Voice.cancel() once before first auto-restart (Android quirk)

const logts = () => new Date().toISOString();
const since = (t0: number) => `${Math.round(performance.now() - t0)}ms`;

export function useVoiceRecognition(language: string = "en") {
  const [voiceState, setVoiceState] = useState<VState>({
    isRecording: false,
    transcript: "",
    liveTranscript: "",
    error: null,
  });

  // refs for stable internal state
  const transcriptRef = useRef<string>("");
  const isRecordingRef = useRef(false);
  const startingRef = useRef(false);
  const stoppingRef = useRef(false);
  const manualStopRef = useRef(false);
  const autoRestartEnabledRef = useRef(false);
  const restartTimerRef = useRef<NodeJS.Timeout | null>(null);

  // per-start attempt tracking
  const sessionIdRef = useRef(0);
  const pendingStartTimerRef = useRef<NodeJS.Timeout | null>(null);
  const lastEventAtRef = useRef<number>(performance.now());
  const firstAutoRestartTriedCancelRef = useRef(false);
  const languageRef = useRef(language);

  const trace = useCallback((...args: any[]) => {
    if (!DEBUG) return;
    // eslint-disable-next-line no-console
    console.log(`[VOICE ${logts()}]`, ...args);
  }, []);

  useEffect(() => {
    languageRef.current = language;
    trace(`🌐 recognition language set to ${languageRef.current}`);
  }, [language, trace]);

  const setTranscript = (next: string) => {
    transcriptRef.current = next;
    setVoiceState((s) => ({ ...s, transcript: next, liveTranscript: next }));
  };
  const setLive = (next: string) =>
    setVoiceState((s) => ({ ...s, liveTranscript: next }));

  const clearRestartTimer = () => {
    if (restartTimerRef.current) {
      clearTimeout(restartTimerRef.current);
      restartTimerRef.current = null;
      trace("🔄 cleared restart timer");
    }
  };

  const clearPendingStartTimer = () => {
    if (pendingStartTimerRef.current) {
      clearTimeout(pendingStartTimerRef.current);
      pendingStartTimerRef.current = null;
      trace("⏱️ cleared pending-start watchdog");
    }
  };

  /** Reset state completely */
  const resetState = useCallback(() => {
    trace("🔄 resetState()");
    clearRestartTimer();
    clearPendingStartTimer();
    startingRef.current = false;
    stoppingRef.current = false;
    manualStopRef.current = false;
    isRecordingRef.current = false;
    sessionIdRef.current = 0;
    transcriptRef.current = "";
    setVoiceState({ isRecording: false, transcript: "", liveTranscript: "", error: null });
  }, []);

  /** internal: actually call Voice.start and arm pending-start watchdog */
  const _doStart = useCallback(
    async (reset: boolean, caller: string) => {
      const sid = ++sessionIdRef.current;
      const t0 = performance.now();
      const currentLanguage = languageRef.current || "en";
      trace(`▶️ start[sid=${sid}] caller=${caller} lang=${currentLanguage} reset=${reset}`);

      try {
        await Voice.start(currentLanguage);
        // Voice.start resolved — now we expect onSpeechStart soon
        trace(`start[sid=${sid}] resolved in ${since(t0)}; awaiting onSpeechStart...`);
        pendingStartTimerRef.current = setTimeout(async () => {
          // onSpeechStart did NOT arrive in time
          trace(`⚠️ start[sid=${sid}] pending-start watchdog fired after ${PENDING_START_WATCHDOG_MS}ms — no onSpeechStart yet`);
          // Retry *once* for this sid (only if still not recording and not stopping)
          if (!isRecordingRef.current && !stoppingRef.current) {
            trace(`↻ start[sid=${sid}] retrying Voice.start() (no onSpeechStart)`);
            try {
              const retryLanguage = languageRef.current || "en";
              await Voice.start(retryLanguage);
              trace(`↻ start[sid=${sid}] retry call resolved; waiting on onSpeechStart...`);
            } catch (err) {
              trace(`❌ start[sid=${sid}] retry start failed`, err);
              setVoiceState((s) => ({ ...s, error: (err as any)?.error ?? err as any }));
            }
          }
        }, PENDING_START_WATCHDOG_MS);
      } catch (err) {
        trace(`❌ start[sid=${sid}] threw in ${since(t0)}`, err);
        setVoiceState((s) => ({ ...s, error: (err as any)?.error ?? err as any }));
        // do not mark recording; leave flags as-is
      }
    },
    [language]
  );

  /** START (public, stable) */
  const safeStartRecognizing = useCallback(
    async (reset = false) => {
      const t0 = performance.now();
      // decide new session plan
      if (reset) {
        setTranscript("");
        manualStopRef.current = false;
      } else {
        manualStopRef.current = false;
      }

      // state guards
      if (startingRef.current) {
        trace(`❌ start blocked: already starting (elapsed ${since(t0)})`);
        return;
      }
      if (stoppingRef.current) {
        trace(`❌ start blocked: currently stopping (elapsed ${since(t0)})`);
        return;
      }
      if (isRecordingRef.current) {
        trace(`❌ start blocked: already recording (elapsed ${since(t0)})`);
        return;
      }

      startingRef.current = true;
      try {
        // Android quirk: occasionally needs a cancel before the *first* auto-restart attempt
        if (
          Platform.OS === "android" &&
          FIRST_AUTORESTART_CANCEL_WORKAROUND &&
          autoRestartEnabledRef.current &&
          !manualStopRef.current &&
          !firstAutoRestartTriedCancelRef.current
        ) {
          firstAutoRestartTriedCancelRef.current = true;
          trace("🛠️ android cancel() workaround before first auto-restart");
          try {
            await Voice.cancel(); // clear any stuck native state
            trace("🛠️ cancel() done");
          } catch (e) {
            trace("🛠️ cancel() threw (ignored)", e);
          }
        }

        await _doStart(reset, "safeStartRecognizing");
      } finally {
        startingRef.current = false;
      }
    },
    [_doStart]
  );

  /** STOP (public, stable) */
  const stopRecognizing = useCallback(async () => {
    const sid = sessionIdRef.current;
    trace(`⏹️ stop(sid=${sid})`);
    manualStopRef.current = true;
    stoppingRef.current = true;
    clearRestartTimer();
    clearPendingStartTimer();
    try {
      await Voice.stop();
    } catch (err) {
      trace("❌ stop failed", err);
      setVoiceState((s) => ({ ...s, error: (err as any)?.error ?? err as any }));
    } finally {
      isRecordingRef.current = false;
      stoppingRef.current = false;
      setVoiceState((s) => ({ ...s, isRecording: false }));
    }
  }, []);

  /** Auto-restart toggle */
  const setAutoRestartEnabled = (enabled: boolean) => {
    trace(`⚙️ setAutoRestartEnabled -> ${enabled}`);
    autoRestartEnabledRef.current = enabled;
  };

  /** merge helper to avoid dup chunks */
  /*const mergeChunk = (prev: string, chunk: string) => {
    if (!prev) return chunk;
    if (chunk.startsWith(prev)) return chunk;    // cumulative final
    if (prev.endsWith(chunk)) return prev;       // duplicate tail
    return `${prev} ${chunk}`.replace(/\s+/g, " ");
  };*/
  const mergeChunk = (prev: string, chunk: string) => {
  if (!prev) return chunk;
  if (!chunk) return prev;

  // Handle cumulative finals/partials on iOS
  if (chunk.startsWith(prev) || chunk.includes(prev)) return chunk;
  if (prev.endsWith(chunk) || prev.includes(chunk)) return prev;

  return `${prev} ${chunk}`.replace(/\s+/g, " ").trim();
};


  // ====== REGISTER LISTENERS ONCE ======
  useEffect(() => {
    let stallTimer: NodeJS.Timeout | null = null;

    const armStallTimer = () => {
      if (stallTimer) clearTimeout(stallTimer);
      stallTimer = setTimeout(() => {
        if (isRecordingRef.current) {
          trace(
            `⏳ stall: recording but no events for ${EVENT_STALL_WARN_MS}ms (lastEventAt=${since(
              lastEventAtRef.current
            )} ago)`
          );
        }
      }, EVENT_STALL_WARN_MS);
    };

    Voice.onSpeechStart = (_e: SpeechStartEvent) => {
      lastEventAtRef.current = performance.now();
      clearPendingStartTimer();
      trace(`EVENT onSpeechStart (sid=${sessionIdRef.current})`);
      isRecordingRef.current = true;
      setVoiceState((s) => ({ ...s, isRecording: true }));
      armStallTimer();
    };
/*
    Voice.onSpeechPartialResults = (e: SpeechPartialResultsEvent) => {
      lastEventAtRef.current = performance.now();
      const partial = (e.value?.[0] ?? "").trim();
      if (!partial) return;
      setLive(mergeChunk(transcriptRef.current.trim(), partial));
      armStallTimer();
    };
*/
Voice.onSpeechPartialResults = (e: SpeechPartialResultsEvent) => {
  lastEventAtRef.current = performance.now();
  const partial = (e.value?.[0] ?? "").trim();
  if (!partial) return;

  if (Platform.OS === "ios") {
    // iOS partials are cumulative, so just show them directly
    setLive(partial);
  } else {
    // Android partials are not cumulative — we merge them
    setLive(mergeChunk(transcriptRef.current.trim(), partial));
  }

  armStallTimer();
};
   /* Voice.onSpeechResults = (e: SpeechResultsEvent) => {
      lastEventAtRef.current = performance.now();
      const chunk = (e.value?.[0] ?? "").trim();
      trace(`EVENT onSpeechResults -> ${chunk}`);
      if (!chunk) return;
      setTranscript(mergeChunk(transcriptRef.current.trim(), chunk));
      armStallTimer();
    };
*/
Voice.onSpeechResults = (e: SpeechResultsEvent) => {
  lastEventAtRef.current = performance.now();
  const chunk = (e.value?.[0] ?? "").trim();
  trace(`EVENT onSpeechResults -> ${chunk}`);
  if (!chunk) return;

  if (Platform.OS === "ios") {
    setTranscript(chunk); // trust iOS to give you clean, cumulative result
  } else {
    setTranscript(mergeChunk(transcriptRef.current.trim(), chunk));
  }

  armStallTimer();
};

    Voice.onSpeechEnd = () => {
      lastEventAtRef.current = performance.now();
      trace("EVENT onSpeechEnd");
      isRecordingRef.current = false;
      stoppingRef.current = false;
      setVoiceState((s) => ({ ...s, isRecording: false }));

      if (autoRestartEnabledRef.current && !manualStopRef.current) {
        trace(`↻ scheduling auto-restart in ${RESTART_AFTER_END_MS}ms (speech end)`);
        clearRestartTimer();
        restartTimerRef.current = setTimeout(() => {
          safeStartRecognizing(false); // keep transcript
        }, RESTART_AFTER_END_MS);
      }
    };

    Voice.onSpeechError = (e: SpeechErrorEvent) => {
      lastEventAtRef.current = performance.now();
      trace("EVENT onSpeechError", e);
      isRecordingRef.current = false;
      stoppingRef.current = false;
      setVoiceState((s) => ({ ...s, isRecording: false, error: e.error }));

      if (autoRestartEnabledRef.current && !manualStopRef.current) {
        trace(`↻ scheduling auto-restart in ${RESTART_AFTER_ERR_MS}ms (error)`);
        clearRestartTimer();
        restartTimerRef.current = setTimeout(() => {
          safeStartRecognizing(false); // keep transcript
        }, RESTART_AFTER_ERR_MS);
      }
    };

    return () => {
      trace("🔚 cleanup listeners");
      if (stallTimer) clearTimeout(stallTimer);
      clearRestartTimer();
      clearPendingStartTimer();
      Voice.destroy().then(Voice.removeAllListeners);
    };
    // safeStartRecognizing is stable enough (callback); if ESLint complains, keep deps empty on purpose.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return {
    voiceState,                 // { isRecording, transcript, liveTranscript, error }
    safeStartRecognizing,
    stopRecognizing,
    resetState,
    setAutoRestartEnabled,
  };
}
