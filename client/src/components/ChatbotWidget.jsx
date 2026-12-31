import React, { useEffect, useMemo, useRef, useState } from "react";
import { useLocation } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import {
  MessageCircle,
  RotateCcw,
  Send,
  Sparkles,
  X,
} from "lucide-react";
import { apiRequest } from "@/lib/api";

const WELCOME_MESSAGE = {
  id: "welcome",
  role: "assistant",
  content:
    "Hi! I'm Kovai Assistant. Ask me anything about mock interviews, plans, camera/mic setup, or interview tips.",
};

function getPageContext(pathname = "/") {
  if (pathname.startsWith("/dashboard/upgrade")) {
    return {
      nudge: "Questions on Pro?",
      prompts: [
        "Free vs Pro differences",
        "Annual plan savings",
        "How does Razorpay work?",
      ],
    };
  }
  if (pathname.startsWith("/contact")) {
    return {
      nudge: "Need a quick answer?",
      prompts: [
        "Who built Kovai?",
        "How do I contact Fenil?",
        "How does Kovai work?",
      ],
    };
  }
  if (pathname.startsWith("/dashboard/analytics")) {
    return {
      nudge: "Need score insights?",
      prompts: [
        "How do I lower filler words?",
        "What is an optimal WPM pace?",
        "How to raise my rating?",
      ],
    };
  }
  if (pathname.startsWith("/dashboard/questions")) {
    return {
      nudge: "Need answer tips?",
      prompts: [
        "How to structure answers",
        "Explain React hooks simply",
        "Top backend interview tips",
      ],
    };
  }
  if (pathname.startsWith("/dashboard/how")) {
    return {
      nudge: "Any setup doubt?",
      prompts: [
        "Camera shows DroidCam/black?",
        "Voice typing not working?",
        "Best browser for Kovai?",
      ],
    };
  }
  if (pathname.startsWith("/dashboard/interview")) {
    return {
      nudge: "Need a quick tip?",
      prompts: [
        "Quick confidence tip",
        "STAR method example",
        "How to handle tough questions",
      ],
    };
  }
  if (pathname.startsWith("/dashboard")) {
    return {
      nudge: "Need role ideas?",
      prompts: [
        "Full Stack role prompt idea",
        "How free 3 rounds work",
        "Tips before starting",
      ],
    };
  }
  return {
    nudge: "Have a doubt? Ask me",
    prompts: [
      "How does Kovai work?",
      "What's included in Pro?",
      "Give me 3 React interview tips",
      "Explain the STAR method",
    ],
  };
}

function ChatbotWidget() {
  const { pathname } = useLocation();
  const pageContext = useMemo(() => getPageContext(pathname), [pathname]);

  const [open, setOpen] = useState(false);
  const [nudgeDismissed, setNudgeDismissed] = useState(false);
  const [showNudge, setShowNudge] = useState(false);
  const [messages, setMessages] = useState([WELCOME_MESSAGE]);
  const [input, setInput] = useState("");
  const [thinking, setThinking] = useState(false);
  const [typingId, setTypingId] = useState(null);

  const scrollEndRef = useRef(null);
  const inputRef = useRef(null);
  const typingTimerRef = useRef(null);

  // Subtle delayed entrance for the floating nudge pill
  useEffect(() => {
    const timer = setTimeout(() => setShowNudge(true), 1200);
    return () => clearTimeout(timer);
  }, []);

  const scrollToBottom = () => {
    scrollEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    if (open) {
      scrollToBottom();
      setTimeout(() => inputRef.current?.focus(), 200);
    }
  }, [open, messages, thinking]);

  useEffect(() => {
    return () => {
      if (typingTimerRef.current) clearInterval(typingTimerRef.current);
    };
  }, []);

  const streamLetterByLetter = (messageId, fullText) => {
    if (typingTimerRef.current) clearInterval(typingTimerRef.current);
    setTypingId(messageId);
    let cursor = 0;

    typingTimerRef.current = setInterval(() => {
      cursor += 1;
      const slice = fullText.slice(0, cursor);

      setMessages((prev) =>
        prev.map((m) => (m.id === messageId ? { ...m, content: slice } : m))
      );

      if (cursor >= fullText.length) {
        clearInterval(typingTimerRef.current);
        typingTimerRef.current = null;
        setTypingId(null);
      }
    }, 14);
  };

  const sendMessage = async (textOverride) => {
    const text = String(textOverride ?? input).trim();
    if (!text || thinking || typingId) return;

    const userMsg = {
      id: `user-${Date.now()}`,
      role: "user",
      content: text,
    };

    const nextHistory = [...messages, userMsg].filter(
      (m) => m.id !== "welcome"
    );

    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setThinking(true);

    try {
      const data = await apiRequest("/api/chat", {
        method: "POST",
        body: JSON.stringify({
          message: text,
          page: pathname,
          history: nextHistory.slice(-6).map((m) => ({
            role: m.role,
            content: m.content,
          })),
        }),
      });

      const replyText =
        data?.reply || "I'm here to help! Could you rephrase that question?";
      const assistantId = `ai-${Date.now()}`;

      setThinking(false);
      setMessages((prev) => [
        ...prev,
        { id: assistantId, role: "assistant", content: "" },
      ]);
      streamLetterByLetter(assistantId, replyText);
    } catch (err) {
      const assistantId = `err-${Date.now()}`;
      setThinking(false);
      setMessages((prev) => [
        ...prev,
        { id: assistantId, role: "assistant", content: "" },
      ]);
      streamLetterByLetter(
        assistantId,
        err?.message || "Sorry, I couldn't connect right now. Please try again."
      );
    }
  };

  const handleClear = () => {
    if (typingTimerRef.current) {
      clearInterval(typingTimerRef.current);
      typingTimerRef.current = null;
    }
    setTypingId(null);
    setThinking(false);
    setMessages([WELCOME_MESSAGE]);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    sendMessage();
  };

  return (
    <div className="fixed bottom-5 right-5 z-50 flex flex-col items-end">
      {/* Animated Chat Panel */}
      <AnimatePresence>
        {open && (
          <motion.div
            key="kovai-chat-panel"
            initial={{ opacity: 0, y: 20, scale: 0.92 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.94 }}
            transition={{ type: "spring", stiffness: 360, damping: 28 }}
            style={{ transformOrigin: "bottom right" }}
            className="mb-3 flex h-[510px] max-h-[76vh] w-[calc(100vw-2.5rem)] max-w-[375px] flex-col overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-2xl shadow-gray-900/15"
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-gray-100 bg-white px-4 py-3">
              <div className="flex items-center gap-2.5">
                <div className="relative flex h-9 w-9 items-center justify-center rounded-xl bg-primary text-white shadow-sm">
                  <Sparkles className="h-4 w-4" />
                  <span className="absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full border-2 border-white bg-emerald-500" />
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-gray-900 leading-tight">
                    Kovai Assistant
                  </h3>
                  <p className="text-[11px] text-emerald-600 font-medium">
                    Online · AI Interview Coach
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={handleClear}
                  title="Clear chat"
                  aria-label="Clear chat"
                  className="rounded-lg p-1.5 text-gray-400 transition-colors hover:bg-gray-100 hover:text-gray-700"
                >
                  <RotateCcw className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  title="Close chat"
                  aria-label="Close chat"
                  className="rounded-lg p-1.5 text-gray-400 transition-colors hover:bg-gray-100 hover:text-gray-700"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto bg-gray-50/70 px-4 py-4 space-y-3">
              {messages.map((msg) => {
                const isUser = msg.role === "user";
                const isTypingThis = typingId === msg.id;

                return (
                  <motion.div
                    key={msg.id}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.22 }}
                    className={`flex ${isUser ? "justify-end" : "justify-start"}`}
                  >
                    <div
                      className={`max-w-[85%] whitespace-pre-wrap rounded-2xl px-3.5 py-2.5 text-[13px] leading-relaxed shadow-sm ${
                        isUser
                          ? "rounded-br-sm bg-primary text-white"
                          : "rounded-bl-sm border border-gray-200 bg-white text-gray-800"
                      }`}
                    >
                      {msg.content}
                      {isTypingThis && (
                        <span
                          className="ml-0.5 inline-block h-3.5 w-[2px] align-middle bg-primary animate-cursor-blink"
                          aria-hidden="true"
                        />
                      )}
                    </div>
                  </motion.div>
                );
              })}

              {/* Page-aware Quick Suggestions */}
              {messages.length === 1 && !thinking && (
                <motion.div
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.15 }}
                  className="flex flex-wrap gap-2 pt-1"
                >
                  {pageContext.prompts.map((prompt) => (
                    <button
                      key={prompt}
                      type="button"
                      onClick={() => sendMessage(prompt)}
                      className="rounded-full border border-gray-200 bg-white px-3 py-1.5 text-[11px] font-medium text-gray-700 transition-all hover:border-primary hover:bg-primary/5 hover:text-primary"
                    >
                      {prompt}
                    </button>
                  ))}
                </motion.div>
              )}

              {/* Thinking Dots */}
              {thinking && (
                <motion.div
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="flex justify-start"
                >
                  <div className="inline-flex items-center gap-1.5 rounded-2xl rounded-bl-sm border border-gray-200 bg-white px-4 py-3 shadow-sm">
                    {[0, 0.15, 0.3].map((delay, i) => (
                      <motion.span
                        key={i}
                        className="h-1.5 w-1.5 rounded-full bg-primary/70"
                        animate={{ y: [0, -4, 0], opacity: [0.4, 1, 0.4] }}
                        transition={{
                          duration: 0.75,
                          repeat: Infinity,
                          delay,
                        }}
                      />
                    ))}
                  </div>
                </motion.div>
              )}

              <div ref={scrollEndRef} />
            </div>

            {/* Input */}
            <form
              onSubmit={handleSubmit}
              className="flex items-center gap-2 border-t border-gray-100 bg-white px-3 py-2.5"
            >
              <input
                ref={inputRef}
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                disabled={thinking || Boolean(typingId)}
                placeholder="Ask Kovai anything..."
                className="flex-1 rounded-xl border border-gray-200 bg-gray-50 px-3.5 py-2 text-sm text-gray-800 placeholder:text-gray-400 focus:border-primary focus:bg-white focus:outline-none disabled:opacity-60"
              />
              <motion.button
                type="submit"
                whileTap={{ scale: 0.92 }}
                disabled={!input.trim() || thinking || Boolean(typingId)}
                aria-label="Send message"
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary text-white shadow-sm transition-colors hover:bg-primary/90 disabled:opacity-40"
              >
                <Send className="h-4 w-4" />
              </motion.button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Trendy Minimal Floating Nudge Pill Above Launcher */}
      <AnimatePresence>
        {!open && showNudge && !nudgeDismissed && (
          <motion.div
            key={`nudge-${pageContext.nudge}`}
            initial={{ opacity: 0, y: 10, scale: 0.92 }}
            animate={{ opacity: 1, y: [0, -3, 0], scale: 1 }}
            exit={{ opacity: 0, y: 6, scale: 0.92 }}
            transition={{
              opacity: { duration: 0.25 },
              scale: { type: "spring", stiffness: 360, damping: 24 },
              y: { duration: 3.4, repeat: Infinity, ease: "easeInOut" },
            }}
            className="mb-2.5 flex items-center gap-1.5 rounded-full border border-gray-200/90 bg-white/95 py-1.5 pl-3.5 pr-2 text-xs font-medium text-gray-800 shadow-lg shadow-gray-900/10 backdrop-blur-md"
          >
            <button
              type="button"
              onClick={() => setOpen(true)}
              className="flex items-center gap-2 focus:outline-none"
            >
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
              <span className="whitespace-nowrap">{pageContext.nudge}</span>
            </button>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setNudgeDismissed(true);
              }}
              aria-label="Dismiss tip"
              className="ml-0.5 rounded-full p-0.5 text-gray-400 transition-colors hover:bg-gray-100 hover:text-gray-700"
            >
              <X className="h-3 w-3" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Floating Launcher Button */}
      <motion.button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        whileHover={{ scale: 1.06 }}
        whileTap={{ scale: 0.93 }}
        aria-label={open ? "Close Kovai Assistant" : "Open Kovai Assistant"}
        className="relative flex h-14 w-14 items-center justify-center rounded-full bg-primary text-white shadow-lg shadow-primary/30 transition-shadow hover:shadow-xl hover:shadow-primary/40 focus:outline-none focus:ring-2 focus:ring-primary/40 focus:ring-offset-2"
      >
        <AnimatePresence mode="wait" initial={false}>
          {open ? (
            <motion.span
              key="close-icon"
              initial={{ rotate: -90, opacity: 0 }}
              animate={{ rotate: 0, opacity: 1 }}
              exit={{ rotate: 90, opacity: 0 }}
              transition={{ duration: 0.16 }}
            >
              <X className="h-6 w-6" />
            </motion.span>
          ) : (
            <motion.span
              key="open-icon"
              initial={{ rotate: 90, opacity: 0 }}
              animate={{ rotate: 0, opacity: 1 }}
              exit={{ rotate: -90, opacity: 0 }}
              transition={{ duration: 0.16 }}
            >
              <MessageCircle className="h-6 w-6" />
            </motion.span>
          )}
        </AnimatePresence>
        {!open && (
          <span className="absolute right-0.5 top-0.5 flex h-3.5 w-3.5">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
            <span className="relative inline-flex h-3.5 w-3.5 rounded-full border-2 border-white bg-emerald-500" />
          </span>
        )}
      </motion.button>
    </div>
  );
}

export default ChatbotWidget;
