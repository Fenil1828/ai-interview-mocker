import { useCallback, useEffect, useRef, useState } from "react";

const getSpeechRecognition = () => {
  if (typeof window === "undefined") return null;
  return window.SpeechRecognition || window.webkitSpeechRecognition || null;
};

export function useInstantSpeechToText({ lang = "en-US", onFinalText } = {}) {
  const [isRecording, setIsRecording] = useState(false);
  const [finalText, setFinalText] = useState("");
  const [interimText, setInterimText] = useState("");
  const [error, setError] = useState("");
  const [isSpeaking, setIsSpeaking] = useState(false);

  const recognitionRef = useRef(null);
  const isRecordingRef = useRef(false);
  const finalBufferRef = useRef("");
  const speakingTimerRef = useRef(null);
  const onFinalTextRef = useRef(onFinalText);

  useEffect(() => {
    onFinalTextRef.current = onFinalText;
  }, [onFinalText]);

  const pulseSpeaking = useCallback(() => {
    setIsSpeaking(true);
    if (speakingTimerRef.current) clearTimeout(speakingTimerRef.current);
    speakingTimerRef.current = setTimeout(() => {
      setIsSpeaking(false);
    }, 350);
  }, []);

  const stop = useCallback(() => {
    isRecordingRef.current = false;
    setIsRecording(false);
    setIsSpeaking(false);
    setInterimText("");
    if (speakingTimerRef.current) {
      clearTimeout(speakingTimerRef.current);
      speakingTimerRef.current = null;
    }
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {
        // ignore if already stopped
      }
    }
  }, []);

  const start = useCallback(
    (initialText = "") => {
      const SpeechRecognition = getSpeechRecognition();
      if (!SpeechRecognition) {
        setError(
          "Your browser does not support live speech-to-text. Use Chrome or Edge, or type your answer below."
        );
        return false;
      }

      setError("");
      finalBufferRef.current = initialText ? initialText.trim() + " " : "";
      setFinalText(initialText.trim());
      setInterimText("");

      const recognition = new SpeechRecognition();
      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.maxAlternatives = 1;
      recognition.lang = lang;

      recognition.onstart = () => {
        isRecordingRef.current = true;
        setIsRecording(true);
      };

      recognition.onresult = (event) => {
        let interim = "";
        let addedFinal = false;

        for (let i = event.resultIndex; i < event.results.length; i++) {
          const result = event.results[i];
          const transcript = result[0]?.transcript || "";
          if (result.isFinal) {
            finalBufferRef.current += transcript.trim() + " ";
            addedFinal = true;
          } else {
            interim += transcript;
          }
        }

        pulseSpeaking();

        if (addedFinal) {
          const updatedFinal = finalBufferRef.current.trim();
          setFinalText(updatedFinal);
          onFinalTextRef.current?.(updatedFinal);
        }
        setInterimText(interim.trim());
      };

      recognition.onerror = (event) => {
        if (event.error === "no-speech" || event.error === "aborted") {
          return;
        }
        if (event.error === "not-allowed" || event.error === "service-not-allowed") {
          setError(
            "Microphone permission denied. Allow Microphone access in your browser address bar and try again."
          );
          stop();
          return;
        }
        if (event.error === "audio-capture") {
          setError("No microphone found. Check your laptop microphone settings.");
          stop();
          return;
        }
        setError(`Speech recognition error: ${event.error}`);
      };

      recognition.onend = () => {
        // Keep listening seamlessly if user hasn't clicked Stop
        if (isRecordingRef.current) {
          try {
            recognition.start();
          } catch {
            isRecordingRef.current = false;
            setIsRecording(false);
          }
        } else {
          setIsRecording(false);
          setInterimText("");
        }
      };

      recognitionRef.current = recognition;
      try {
        recognition.start();
        isRecordingRef.current = true;
        setIsRecording(true);
        return true;
      } catch (err) {
        setError(err?.message || "Failed to start microphone.");
        return false;
      }
    },
    [lang, pulseSpeaking, stop]
  );

  const reset = useCallback((nextText = "") => {
    finalBufferRef.current = nextText ? nextText.trim() + " " : "";
    setFinalText(nextText.trim());
    setInterimText("");
  }, []);

  useEffect(() => {
    return () => {
      isRecordingRef.current = false;
      if (speakingTimerRef.current) clearTimeout(speakingTimerRef.current);
      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop();
        } catch {
          // ignore
        }
      }
    };
  }, []);

  return {
    isRecording,
    isSpeaking,
    finalText,
    interimText,
    liveText: interimText
      ? `${finalText}${finalText ? " " : ""}${interimText}`
      : finalText,
    error,
    start,
    stop,
    reset,
    supported: Boolean(getSpeechRecognition()),
  };
}
