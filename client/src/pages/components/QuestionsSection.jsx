import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  Clock,
  Lightbulb,
  Pause,
  Play,
  RotateCcw,
  Volume2,
} from "lucide-react";
import { toast } from "sonner";
import { formatDuration } from "@/lib/speechAnalytics";

function QuestionsSection({
  mockInterviewQuestion,
  activeQuestionIndex,
  onSelectQuestion,
  interviewData,
}) {
  const configuredTimer =
    interviewData?.timerSeconds !== undefined
      ? Number(interviewData.timerSeconds)
      : 90;

  const [remaining, setRemaining] = useState(configuredTimer);
  const [paused, setPaused] = useState(false);

  // Reset countdown whenever question or timer setting changes
  useEffect(() => {
    setRemaining(configuredTimer);
    setPaused(false);
  }, [activeQuestionIndex, configuredTimer]);

  // Countdown tick
  useEffect(() => {
    if (configuredTimer <= 0 || paused || remaining <= 0) return;
    const id = setInterval(() => {
      setRemaining((prev) => {
        if (prev <= 1) {
          toast("Time's up for this question — wrap up your answer!", {
            id: "timer-expired",
          });
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [configuredTimer, paused, remaining]);

  const textToSpeach = (text) => {
    if ("speechSynthesis" in window) {
      window.speechSynthesis.cancel();
      const speech = new SpeechSynthesisUtterance(text);
      window.speechSynthesis.speak(speech);
    } else {
      alert("Sorry, Your browser does not support text to speech");
    }
  };

  const progress =
    configuredTimer > 0 ? Math.max(0, (remaining / configuredTimer) * 100) : 0;
  const isWarning = configuredTimer > 0 && remaining <= 30 && remaining > 10;
  const isDanger = configuredTimer > 0 && remaining <= 10;

  return (
    mockInterviewQuestion && (
      <div className="my-10 rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
        {/* Round Type / Difficulty / Timer Bar */}
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-gray-100 pb-4">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-primary/10 px-3 py-1 text-[11px] font-semibold text-primary">
              {interviewData?.roundType || "Technical"}
            </span>
            <span className="rounded-full border border-gray-200 bg-gray-50 px-3 py-1 text-[11px] font-semibold text-gray-700">
              {interviewData?.difficulty || "Intermediate"}
            </span>
          </div>

          {configuredTimer > 0 && (
            <div className="flex items-center gap-2">
              <div
                className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold tabular-nums transition-colors ${
                  isDanger
                    ? "border-red-200 bg-red-50 text-red-600 animate-pulse"
                    : isWarning
                    ? "border-amber-200 bg-amber-50 text-amber-700"
                    : "border-gray-200 bg-gray-50 text-gray-800"
                }`}
              >
                <Clock className="h-3.5 w-3.5" />
                <span>{formatDuration(remaining)}</span>
              </div>
              <button
                type="button"
                onClick={() => setPaused((p) => !p)}
                title={paused ? "Resume timer" : "Pause timer"}
                className="rounded-lg border border-gray-200 p-1.5 text-gray-500 transition-colors hover:bg-gray-100 hover:text-gray-800"
              >
                {paused ? (
                  <Play className="h-3.5 w-3.5" />
                ) : (
                  <Pause className="h-3.5 w-3.5" />
                )}
              </button>
              <button
                type="button"
                onClick={() => {
                  setRemaining(configuredTimer);
                  setPaused(false);
                }}
                title="Reset timer"
                className="rounded-lg border border-gray-200 p-1.5 text-gray-500 transition-colors hover:bg-gray-100 hover:text-gray-800"
              >
                <RotateCcw className="h-3.5 w-3.5" />
              </button>
            </div>
          )}
        </div>

        {/* Smooth Countdown Progress Line */}
        {configuredTimer > 0 && (
          <div className="mb-5 h-1.5 w-full overflow-hidden rounded-full bg-gray-100">
            <motion.div
              className={`h-full rounded-full transition-colors duration-300 ${
                isDanger
                  ? "bg-red-500"
                  : isWarning
                  ? "bg-amber-500"
                  : "bg-primary"
              }`}
              animate={{ width: `${progress}%` }}
              transition={{ duration: 0.45, ease: "linear" }}
            />
          </div>
        )}

        {/* Question Chips */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
          {mockInterviewQuestion.map((_question, index) => (
            <button
              type="button"
              key={index}
              onClick={() => onSelectQuestion?.(index)}
              className={`rounded-full border px-3 py-2 text-xs md:text-sm font-medium text-center transition-all ${
                activeQuestionIndex == index
                  ? "border-primary bg-primary text-white shadow-sm"
                  : "border-gray-200 bg-white text-gray-700 hover:border-primary/40 hover:text-primary"
              }`}
            >
              Question #{index + 1}
            </button>
          ))}
        </div>

        {/* Active Question */}
        <motion.h2
          key={activeQuestionIndex}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.28 }}
          className="my-6 text-base md:text-lg font-medium leading-relaxed text-gray-900"
        >
          {mockInterviewQuestion[activeQuestionIndex]?.question}
        </motion.h2>

        <button
          type="button"
          onClick={() =>
            textToSpeach(mockInterviewQuestion[activeQuestionIndex]?.question)
          }
          className="inline-flex items-center gap-2 rounded-lg border border-gray-200 bg-gray-50 px-3 py-1.5 text-xs font-medium text-gray-700 transition-colors hover:border-primary/40 hover:text-primary"
        >
          <Volume2 className="h-4 w-4" />
          Listen Question
        </button>

        <div className="mt-12 rounded-xl border border-blue-100 bg-blue-50/70 p-4">
          <h2 className="flex gap-2 items-center text-sm font-semibold text-primary">
            <Lightbulb className="h-4 w-4" />
            <span>Note</span>
          </h2>
          <p className="mt-1.5 text-xs leading-relaxed text-primary/90">
            {import.meta.env.VITE_QUESTION_NOTE}
          </p>
        </div>
      </div>
    )
  );
}

export default QuestionsSection;
