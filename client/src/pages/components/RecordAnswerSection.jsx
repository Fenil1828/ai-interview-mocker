import React, { useEffect, useMemo, useRef, useState } from "react";
import { motion } from "framer-motion";
import {
  Activity,
  AlertTriangle,
  Clock,
  Gauge,
  LoaderCircle,
  Mic,
  Send,
  StopCircle,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useApi } from "@/lib/api";
import { useInstantSpeechToText } from "@/hooks/useInstantSpeechToText";
import { analyzeSpeech, formatDuration } from "@/lib/speechAnalytics";
import CameraView from "@/components/CameraView";

function RecordAnswerSection({
  mockInterviewQuestion,
  activeQuestionIndex,
  interviewData,
  saveRef,
  onSavingChange,
}) {
  const [userAnswer, setUserAnswer] = useState("");
  const [loading, setLoading] = useState(false);
  const [savedCount, setSavedCount] = useState(0);
  const [durationSec, setDurationSec] = useState(0);
  const textareaRef = useRef(null);
  const wasRecordingRef = useRef(false);
  const apiRequest = useApi();

  const {
    isRecording,
    isSpeaking,
    interimText,
    liveText,
    error,
    start,
    stop,
    reset,
  } = useInstantSpeechToText({
    lang: "en-US",
    onFinalText: (text) => {
      setUserAnswer(text);
    },
  });

  // Track active speaking duration in seconds
  useEffect(() => {
    if (!isRecording) return;
    const id = setInterval(() => {
      setDurationSec((s) => s + 1);
    }, 1000);
    return () => clearInterval(id);
  }, [isRecording]);

  // Value shown instantly in the textbox with zero delay
  const displayedAnswer = isRecording ? liveText : userAnswer;

  // Real-time speech analytics (pace WPM, filler words, clarity score)
  const metrics = useMemo(
    () => analyzeSpeech(displayedAnswer, durationSec),
    [displayedAnswer, durationSec]
  );

  useEffect(() => {
    onSavingChange?.(loading);
  }, [loading, onSavingChange]);

  // Reset answer box, duration, and recording when switching questions
  useEffect(() => {
    if (isRecording) stop();
    setUserAnswer("");
    setDurationSec(0);
    reset("");
  }, [activeQuestionIndex]);

  // Keep textbox scrolled to the newest spoken word instantly
  useEffect(() => {
    if (isRecording && textareaRef.current) {
      textareaRef.current.scrollTop = textareaRef.current.scrollHeight;
    }
  }, [displayedAnswer, isRecording]);

  // Auto-save when stopping recording if enough text was captured
  useEffect(() => {
    if (wasRecordingRef.current && !isRecording) {
      const captured = userAnswer.trim();
      if (captured.length > 10) {
        UpdateUserAnswer(captured);
      }
    }
    wasRecordingRef.current = isRecording;
  }, [isRecording]);

  const UpdateUserAnswer = async (
    answerText = displayedAnswer,
    silentIfEmpty = false
  ) => {
    const trimmed = answerText.trim();
    if (!trimmed) {
      if (!silentIfEmpty) {
        toast.error("Please record or type your answer first");
      }
      return false;
    }

    const currentQuestion = mockInterviewQuestion?.[activeQuestionIndex];
    if (!currentQuestion?.question || !interviewData?.mockId) {
      if (!silentIfEmpty) {
        toast.error("Interview question is still loading, please try again");
      }
      return false;
    }

    const finalMetrics = analyzeSpeech(trimmed, durationSec);

    setLoading(true);
    try {
      const resp = await apiRequest("/api/answers", {
        method: "POST",
        body: JSON.stringify({
          mockIdRef: interviewData.mockId,
          question: currentQuestion.question,
          correctAns: currentQuestion.answer,
          userAns: trimmed,
          speechMetrics: finalMetrics,
        }),
      });

      if (resp) {
        toast.success("Answer saved with AI feedback & speech analytics!");
        setSavedCount((c) => c + 1);
        setUserAnswer("");
        setDurationSec(0);
        reset("");
        return true;
      }
      return false;
    } catch (err) {
      console.error("Failed to save answer:", err);
      toast.error(err.message || "Error saving your answer");
      return false;
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!saveRef) return;
    saveRef.current = async () => {
      const textToSave = (isRecording ? liveText : userAnswer).trim();
      if (isRecording) {
        wasRecordingRef.current = false;
        stop();
      }
      if (!textToSave || loading) return true;
      return await UpdateUserAnswer(textToSave, true);
    };
  });

  const StartStopRecording = () => {
    if (isRecording) {
      setUserAnswer(liveText.trim());
      stop();
    } else {
      start(userAnswer);
    }
  };

  const handleClear = () => {
    if (isRecording) stop();
    setUserAnswer("");
    setDurationSec(0);
    reset("");
  };

  const paceColor =
    metrics.paceLabel === "Optimal"
      ? "text-emerald-700 bg-emerald-50 border-emerald-200"
      : metrics.paceLabel === "Waiting"
      ? "text-gray-600 bg-gray-50 border-gray-200"
      : "text-amber-700 bg-amber-50 border-amber-200";

  return (
    <div className="flex items-center justify-center flex-col">
      <div className="relative flex flex-col mt-10 justify-center items-center bg-black rounded-2xl p-5 w-full max-w-[540px] min-h-[340px] shadow-sm">
        <img
          src="/webcam.png"
          width={200}
          height={200}
          className="absolute"
          alt=""
        />
        <CameraView
          style={{
            height: 400,
            width: 500,
            zIndex: 10,
            objectFit: "cover",
            borderRadius: "12px",
          }}
        />
      </div>

      {error && (
        <p className="mt-3 w-full max-w-[540px] rounded-lg border border-yellow-300 bg-yellow-50 p-3 text-xs text-yellow-800">
          {error}
        </p>
      )}

      <div className="mt-5 flex flex-wrap justify-center gap-3">
        <Button
          disabled={loading}
          variant={isRecording ? "destructive" : "outline"}
          onClick={StartStopRecording}
          className={isRecording ? "shadow-md" : ""}
        >
          {isRecording ? (
            <span className="flex gap-2 items-center">
              <StopCircle className="h-4 w-4 animate-pulse" />
              Stop Recording
            </span>
          ) : (
            <span className="text-primary flex gap-2 items-center">
              <Mic className="h-4 w-4" /> Record Answer
            </span>
          )}
        </Button>

        <Button
          disabled={loading || isRecording || !displayedAnswer.trim()}
          onClick={() => UpdateUserAnswer()}
        >
          {loading ? (
            <>
              <LoaderCircle className="h-4 w-4 mr-2 animate-spin" />
              Saving Feedback...
            </>
          ) : (
            <>
              <Send className="h-4 w-4 mr-2" />
              Save Answer
            </>
          )}
        </Button>

        {displayedAnswer.trim() && !isRecording && (
          <Button
            type="button"
            variant="ghost"
            size="icon"
            disabled={loading}
            onClick={handleClear}
            title="Clear answer"
          >
            <Trash2 className="h-4 w-4 text-gray-500" />
          </Button>
        )}
      </div>

      {/* Live Answer Textbox */}
      <div className="mt-4 w-full max-w-[540px]">
        <div className="mb-1.5 flex items-center justify-between">
          <label className="flex items-center gap-2 text-xs font-medium text-gray-700">
            <span>Your Answer (live instant voice-to-text)</span>
            {isRecording && (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-red-50 px-2 py-0.5 text-[11px] font-semibold text-red-600 border border-red-200">
                <span className="h-2 w-2 rounded-full bg-red-500 animate-ping" />
                LIVE
              </span>
            )}
          </label>
          <div className="flex items-center gap-2">
            {isRecording && (
              <div className="flex h-4 items-end gap-[2px]" aria-hidden="true">
                {[0, 0.15, 0.3, 0.1, 0.25].map((delay, i) => (
                  <span
                    key={i}
                    className={`w-[3px] rounded-full transition-colors ${
                      isSpeaking
                        ? "bg-primary animate-voice-wave"
                        : "bg-primary/40 h-1.5"
                    }`}
                    style={
                      isSpeaking
                        ? { height: "14px", animationDelay: `${delay}s` }
                        : undefined
                    }
                  />
                ))}
              </div>
            )}
            <span className="text-[11px] text-gray-500 tabular-nums">
              {metrics.wordCount} {metrics.wordCount === 1 ? "word" : "words"}
            </span>
          </div>
        </div>

        <div
          className={`relative rounded-lg transition-all duration-200 ${
            isRecording ? "animate-live-glow" : ""
          }`}
        >
          <Textarea
            ref={textareaRef}
            className={`bg-white pr-8 transition-colors duration-200 ${
              isRecording ? "border-primary focus-visible:ring-primary/30" : ""
            }`}
            rows={4}
            placeholder="Click 'Record Answer' and start speaking — words appear here instantly..."
            value={displayedAnswer}
            onChange={(e) => {
              const val = e.target.value;
              setUserAnswer(val);
              reset(val);
            }}
          />
          {isRecording && (
            <span
              className="pointer-events-none absolute bottom-3 right-3 h-4 w-[2px] rounded bg-primary animate-cursor-blink"
              aria-hidden="true"
            />
          )}
        </div>

        {isRecording && interimText && (
          <p className="mt-1.5 truncate text-xs italic text-primary/80 transition-opacity">
            Hearing: &ldquo;{interimText}&rdquo;
          </p>
        )}

        {/* Real-Time Speech Analytics Strip */}
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className="mt-3 rounded-xl border border-gray-200 bg-white p-3.5 shadow-sm"
        >
          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
            <div className="rounded-lg bg-gray-50 px-2.5 py-2">
              <div className="flex items-center gap-1 text-[10px] font-medium uppercase tracking-wide text-gray-500">
                <Clock className="h-3 w-3" /> Duration
              </div>
              <p className="mt-0.5 text-sm font-bold text-gray-900 tabular-nums">
                {formatDuration(durationSec)}
              </p>
            </div>

            <div className={`rounded-lg border px-2.5 py-2 ${paceColor}`}>
              <div className="flex items-center gap-1 text-[10px] font-medium uppercase tracking-wide opacity-80">
                <Gauge className="h-3 w-3" /> Pace
              </div>
              <p className="mt-0.5 text-sm font-bold tabular-nums">
                {metrics.wpm > 0 ? `${metrics.wpm} wpm` : "—"}
              </p>
            </div>

            <div
              className={`rounded-lg border px-2.5 py-2 ${
                metrics.fillerCount > 2
                  ? "border-amber-200 bg-amber-50 text-amber-800"
                  : "border-gray-100 bg-gray-50 text-gray-900"
              }`}
            >
              <div className="flex items-center gap-1 text-[10px] font-medium uppercase tracking-wide opacity-70">
                <AlertTriangle className="h-3 w-3" /> Fillers
              </div>
              <p className="mt-0.5 text-sm font-bold tabular-nums">
                {metrics.fillerCount}
              </p>
            </div>

            <div className="rounded-lg bg-gray-50 px-2.5 py-2">
              <div className="flex items-center gap-1 text-[10px] font-medium uppercase tracking-wide text-gray-500">
                <Activity className="h-3 w-3" /> Clarity
              </div>
              <p className="mt-0.5 text-sm font-bold text-primary tabular-nums">
                {metrics.wordCount > 0 ? `${metrics.clarityScore}%` : "—"}
              </p>
            </div>
          </div>

          {/* Clarity Progress Bar */}
          {metrics.wordCount > 0 && (
            <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-gray-100">
              <motion.div
                className={`h-full rounded-full ${
                  metrics.clarityScore >= 80
                    ? "bg-emerald-500"
                    : metrics.clarityScore >= 55
                    ? "bg-primary"
                    : "bg-amber-500"
                }`}
                animate={{ width: `${metrics.clarityScore}%` }}
                transition={{ duration: 0.35 }}
              />
            </div>
          )}

          {/* Detected Filler Words Pills */}
          {metrics.fillerWords.length > 0 && (
            <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
              <span className="text-[10px] font-medium text-gray-500">
                Detected:
              </span>
              {metrics.fillerWords.slice(0, 5).map((f) => (
                <span
                  key={f.word}
                  className="rounded-full border border-amber-200 bg-amber-50 px-2 py-0.5 text-[10px] font-medium text-amber-800"
                >
                  &ldquo;{f.word}&rdquo; ×{f.count}
                </span>
              ))}
            </div>
          )}
        </motion.div>

        {savedCount > 0 && (
          <p className="mt-2 mb-4 text-xs font-medium text-green-600">
            ✓ {savedCount} answer{savedCount > 1 ? "s" : ""} saved with AI
            feedback &amp; speech metrics.
          </p>
        )}
      </div>
    </div>
  );
}

export default RecordAnswerSection;
