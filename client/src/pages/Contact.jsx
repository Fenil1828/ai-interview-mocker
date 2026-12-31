import React, { useState } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import {
  Check,
  CheckCircle2,
  Clock,
  Copy,
  Github,
  Globe,
  HelpCircle,
  LoaderCircle,
  Mail,
  MapPin,
  MessageSquare,
  Send,
  Sparkles,
} from "lucide-react";
import { toast } from "sonner";
import Header from "@/components/Header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { apiRequest } from "@/lib/api";

const OWNER_EMAIL = "jasanifenil18@gmail.com";

const TOPICS = [
  { id: "General", label: "General Inquiry" },
  { id: "Support", label: "Help & Support" },
  { id: "Billing", label: "Pro Plan & Billing" },
  { id: "Feature Idea", label: "Feature Request" },
  { id: "Partnership", label: "Collaboration" },
];

const QUICK_HELP = [
  {
    icon: MessageSquare,
    topic: "General",
    title: "General Questions",
    desc: "Ask about Kovai, mock interviews, or feedback reports.",
  },
  {
    icon: HelpCircle,
    topic: "Support",
    title: "Technical Support",
    desc: "Camera, mic, voice typing, or account troubleshooting.",
  },
  {
    icon: Sparkles,
    topic: "Feature Idea",
    title: "Ideas & Feedback",
    desc: "Suggest a feature or share ways to make Kovai better.",
  },
];

function Contact() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [topic, setTopic] = useState("General");
  const [message, setMessage] = useState("");
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [copied, setCopied] = useState(false);
  const [emailDelivered, setEmailDelivered] = useState(true);

  const handleCopyEmail = () => {
    navigator.clipboard
      ?.writeText(OWNER_EMAIL)
      .then(() => {
        setCopied(true);
        toast.success("Email copied to clipboard");
        setTimeout(() => setCopied(false), 1800);
      })
      .catch(() => {
        toast.error("Could not copy email");
      });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (message.trim().length < 10) {
      toast.error("Please write at least 10 characters in your message");
      return;
    }

    setSending(true);
    try {
      const resp = await apiRequest("/api/contact", {
        method: "POST",
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          topic,
          message: message.trim(),
        }),
      });

      setEmailDelivered(Boolean(resp?.emailSent));
      setSent(true);
      toast.success(
        resp?.emailSent
          ? "Message sent directly to Fenil Jasani!"
          : "Message received and saved!"
      );
      setName("");
      setEmail("");
      setMessage("");
    } catch (err) {
      console.error("Contact send error:", err);
      toast.error(err.message || "Could not send message. Please try again.");
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50/50 flex flex-col">
      <Header />

      <main className="flex-1 px-4 py-12 sm:px-6 lg:py-16">
        <div className="mx-auto max-w-screen-xl">
          {/* Top Heading */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className="mx-auto max-w-2xl text-center"
          >
            <span className="inline-flex items-center gap-1.5 rounded-full border border-gray-200 bg-white px-3.5 py-1 text-xs font-medium text-gray-600 shadow-sm">
              <Mail className="h-3.5 w-3.5 text-primary" />
              Get in touch
            </span>
            <h1 className="mt-4 text-3xl sm:text-4xl font-bold tracking-tight text-gray-900">
              Contact <span className="text-primary">Fenil Jasani</span>
            </h1>
            <p className="mt-3 text-sm sm:text-base text-gray-500">
              Have a question, idea, or feedback about Kovai? Send a message
              straight to my inbox — I read and reply personally.
            </p>
          </motion.div>

          {/* Main 2-Column Layout */}
          <div className="mt-12 grid grid-cols-1 gap-8 lg:grid-cols-12">
            {/* Left Column — Owner & Details */}
            <motion.div
              initial={{ opacity: 0, x: -16 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{
                duration: 0.5,
                delay: 0.1,
                ease: [0.22, 1, 0.36, 1],
              }}
              className="space-y-5 lg:col-span-5"
            >
              {/* Owner Card */}
              <div className="rounded-2xl border border-gray-200 bg-white p-7 shadow-sm">
                <div className="flex items-center gap-4">
                  <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-primary text-lg font-bold text-white shadow-md shadow-primary/20">
                    FJ
                  </div>
                  <div>
                    <h2 className="text-lg font-bold text-gray-900">
                      Fenil Jasani
                    </h2>
                    <p className="text-xs font-medium text-primary">
                      Founder &amp; Full Stack Developer · Kovai
                    </p>
                  </div>
                </div>

                <p className="mt-4 text-sm leading-relaxed text-gray-600">
                  Building AI-powered career tools to help candidates practice
                  confidently, track speaking clarity, and walk into every
                  interview ready to succeed.
                </p>

                <div className="mt-6 space-y-3.5 border-t border-gray-100 pt-5 text-sm">
                  {/* Direct Email + Copy */}
                  <div className="flex items-center justify-between gap-2 rounded-xl border border-gray-200 bg-gray-50/70 px-3.5 py-2.5">
                    <a
                      href={`mailto:${OWNER_EMAIL}`}
                      className="flex min-w-0 items-center gap-2.5 text-gray-800 hover:text-primary transition-colors"
                    >
                      <Mail className="h-4 w-4 shrink-0 text-primary" />
                      <span className="truncate text-xs sm:text-sm font-medium">
                        {OWNER_EMAIL}
                      </span>
                    </a>
                    <button
                      type="button"
                      onClick={handleCopyEmail}
                      title="Copy email"
                      className="shrink-0 rounded-lg p-1.5 text-gray-500 transition-colors hover:bg-white hover:text-gray-900"
                    >
                      {copied ? (
                        <Check className="h-4 w-4 text-emerald-600" />
                      ) : (
                        <Copy className="h-4 w-4" />
                      )}
                    </button>
                  </div>

                  <div className="flex items-center gap-3 text-xs sm:text-sm text-gray-600">
                    <Clock className="h-4 w-4 shrink-0 text-gray-400" />
                    <span>Typical response time: within 24 hours</span>
                  </div>

                  <div className="flex items-center gap-3 text-xs sm:text-sm text-gray-600">
                    <MapPin className="h-4 w-4 shrink-0 text-gray-400" />
                    <span>Gujarat, India (IST · UTC+5:30)</span>
                  </div>

                  <div className="flex items-center gap-3 text-xs sm:text-sm text-gray-600">
                    <Globe className="h-4 w-4 shrink-0 text-gray-400" />
                    <a
                      href="https://github.com/Fenil1828/ai-interview-mocker"
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 font-medium text-gray-800 hover:text-primary transition-colors"
                    >
                      <Github className="h-3.5 w-3.5" />
                      github.com/Fenil1828/ai-interview-mocker
                    </a>
                  </div>
                </div>
              </div>

              {/* Quick Topic Selectors */}
              <div className="space-y-2.5">
                {QUICK_HELP.map((item, idx) => {
                  const Icon = item.icon;
                  const active = topic === item.topic;
                  return (
                    <motion.button
                      key={item.title}
                      type="button"
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.2 + idx * 0.06 }}
                      onClick={() => setTopic(item.topic)}
                      className={`group flex w-full items-start gap-3.5 rounded-2xl border p-4 text-left transition-all duration-200 hover:-translate-y-0.5 ${
                        active
                          ? "border-primary/50 bg-white shadow-md shadow-primary/5"
                          : "border-gray-200 bg-white/80 hover:border-gray-300 hover:bg-white shadow-sm"
                      }`}
                    >
                      <div
                        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl transition-colors ${
                          active
                            ? "bg-primary text-white"
                            : "bg-gray-100 text-gray-600 group-hover:bg-primary/10 group-hover:text-primary"
                        }`}
                      >
                        <Icon className="h-4 w-4" />
                      </div>
                      <div>
                        <h3 className="text-sm font-semibold text-gray-900">
                          {item.title}
                        </h3>
                        <p className="mt-0.5 text-xs text-gray-500">
                          {item.desc}
                        </p>
                      </div>
                    </motion.button>
                  );
                })}
              </div>
            </motion.div>

            {/* Right Column — Interactive Contact Form */}
            <motion.div
              initial={{ opacity: 0, x: 16 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{
                duration: 0.5,
                delay: 0.14,
                ease: [0.22, 1, 0.36, 1],
              }}
              className="lg:col-span-7"
            >
              <div className="h-full rounded-2xl border border-gray-200 bg-white p-7 shadow-sm sm:p-9">
                <AnimatePresence mode="wait">
                  {sent ? (
                    <motion.div
                      key="sent-state"
                      initial={{ opacity: 0, scale: 0.94 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0 }}
                      transition={{
                        type: "spring",
                        stiffness: 320,
                        damping: 26,
                      }}
                      className="flex h-full min-h-[380px] flex-col items-center justify-center text-center"
                    >
                      <motion.div
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        transition={{
                          type: "spring",
                          stiffness: 260,
                          damping: 18,
                          delay: 0.08,
                        }}
                        className="flex h-16 w-16 items-center justify-center rounded-full bg-emerald-50 text-emerald-600 border border-emerald-200"
                      >
                        <CheckCircle2 className="h-9 w-9" />
                      </motion.div>
                      <h3 className="mt-5 text-2xl font-bold text-gray-900">
                        Message Sent!
                      </h3>
                      <p className="mt-2 max-w-md text-sm text-gray-500">
                        {emailDelivered
                          ? `Thanks for reaching out! Your message has been delivered straight to ${OWNER_EMAIL}. Fenil will reply soon.`
                          : `Thanks for reaching out! Your message has been saved securely for Fenil Jasani (${OWNER_EMAIL}).`}
                      </p>
                      <div className="mt-7 flex flex-wrap justify-center gap-3">
                        <Button
                          variant="outline"
                          onClick={() => setSent(false)}
                        >
                          Send Another Message
                        </Button>
                        <Link to="/dashboard">
                          <Button>Go to Dashboard</Button>
                        </Link>
                      </div>
                    </motion.div>
                  ) : (
                    <motion.form
                      key="contact-form"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      onSubmit={handleSubmit}
                      className="space-y-5"
                    >
                      <div>
                        <h2 className="text-xl font-bold text-gray-900">
                          Send a Message
                        </h2>
                        <p className="mt-1 text-xs text-gray-500">
                          Delivered directly to{" "}
                          <span className="font-medium text-gray-700">
                            {OWNER_EMAIL}
                          </span>
                        </p>
                      </div>

                      {/* Topic Pills */}
                      <div>
                        <label className="mb-2 block text-xs font-semibold text-gray-700">
                          Topic
                        </label>
                        <div className="flex flex-wrap gap-2">
                          {TOPICS.map((item) => (
                            <button
                              key={item.id}
                              type="button"
                              onClick={() => setTopic(item.id)}
                              className={`rounded-full border px-3.5 py-1.5 text-xs font-medium transition-all duration-150 ${
                                topic === item.id
                                  ? "border-primary bg-primary text-white shadow-sm"
                                  : "border-gray-200 bg-gray-50 text-gray-600 hover:border-gray-300 hover:bg-white"
                              }`}
                            >
                              {item.label}
                            </button>
                          ))}
                        </div>
                      </div>

                      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <div>
                          <label className="mb-1.5 block text-xs font-semibold text-gray-700">
                            Your Name
                          </label>
                          <Input
                            required
                            maxLength={100}
                            placeholder="Ex. Aarav Mehta"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                          />
                        </div>
                        <div>
                          <label className="mb-1.5 block text-xs font-semibold text-gray-700">
                            Your Email
                          </label>
                          <Input
                            required
                            type="email"
                            maxLength={150}
                            placeholder="you@example.com"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                          />
                        </div>
                      </div>

                      <div>
                        <div className="mb-1.5 flex items-center justify-between">
                          <label className="text-xs font-semibold text-gray-700">
                            Message
                          </label>
                          <span className="text-[11px] text-gray-400 tabular-nums">
                            {message.length} / 1500
                          </span>
                        </div>
                        <Textarea
                          required
                          rows={6}
                          maxLength={1500}
                          placeholder="Tell me how I can help, share feedback, or describe your collaboration idea..."
                          value={message}
                          onChange={(e) => setMessage(e.target.value)}
                        />
                      </div>

                      <div className="flex flex-col gap-3 pt-2 sm:flex-row sm:items-center sm:justify-between">
                        <p className="text-[11px] text-gray-400">
                          Your details are only used to reply to your message.
                        </p>
                        <Button
                          type="submit"
                          size="lg"
                          disabled={sending}
                          className="rounded-xl px-7 shadow-sm"
                        >
                          {sending ? (
                            <>
                              <LoaderCircle className="mr-2 h-4 w-4 animate-spin" />
                              Sending...
                            </>
                          ) : (
                            <>
                              <Send className="mr-2 h-4 w-4" />
                              Send Message
                            </>
                          )}
                        </Button>
                      </div>
                    </motion.form>
                  )}
                </AnimatePresence>
              </div>
            </motion.div>
          </div>
        </div>
      </main>

      {/* Clean Footer */}
      <footer className="border-t border-gray-200 bg-secondary py-8 px-4">
        <div className="mx-auto flex max-w-screen-xl flex-col items-center justify-between gap-4 sm:flex-row">
          <Link to="/">
            <img src="/logo.svg" alt="Kovai" className="h-8 w-auto" />
          </Link>
          <div className="flex flex-wrap justify-center gap-5 text-xs sm:text-sm text-gray-600">
            <Link to="/" className="hover:text-primary transition-colors">
              Home
            </Link>
            <Link
              to="/dashboard"
              className="hover:text-primary transition-colors"
            >
              Dashboard
            </Link>
            <Link
              to="/dashboard/how"
              className="hover:text-primary transition-colors"
            >
              How it Works?
            </Link>
            <Link
              to="/contact"
              className="font-medium text-primary transition-colors"
            >
              Contact
            </Link>
          </div>
          <p className="text-xs text-gray-500">
            © {new Date().getFullYear()} Kovai · Built by Fenil Jasani
          </p>
        </div>
      </footer>
    </div>
  );
}

export default Contact;
