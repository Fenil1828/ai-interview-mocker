import React from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  AtomIcon,
  Camera,
  CheckCircle2,
  Lightbulb,
  Mic,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Target,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import Reveal from "@/components/Reveal";

const STEPS = [
  {
    number: "01",
    icon: AtomIcon,
    title: "Enter Your Job Role & Tech Stack",
    description:
      "Go to the Dashboard, click '+ Add New', and enter your target role, skills or job description, and years of experience.",
    points: [
      "Tailored to your exact role & seniority",
      "Generates realistic technical & behavioral questions",
      "Saves automatically to your MongoDB history",
    ],
  },
  {
    number: "02",
    icon: Camera,
    title: "Set Up Camera & Microphone",
    description:
      "Enable your laptop webcam and microphone before starting so your mock session feels just like a real video interview.",
    points: [
      "Auto-selects your real laptop camera over virtual drivers",
      "Switch cameras anytime from the dropdown selector",
      "Your video is never recorded or uploaded",
    ],
  },
  {
    number: "03",
    icon: Mic,
    title: "Answer With Instant Live Typing",
    description:
      "Play each question aloud via text-to-speech, click 'Record Answer', and watch your words appear live in the textbox with zero delay.",
    points: [
      "Real-time voice-wave equalizer & word counter",
      "Edit the transcript or type manually anytime",
      "Auto-saves when moving to Next or End Interview",
    ],
  },
  {
    number: "04",
    icon: Sparkles,
    title: "Get AI Rating & Coaching Feedback",
    description:
      "End the interview to unlock your personalized report comparing your answer with the ideal sample response and AI improvement tips.",
    points: [
      "Clear rating for every answered question",
      "Side-by-side comparison with ideal answers",
      "Retake interviews anytime to raise your score",
    ],
  },
];

const TIPS = [
  {
    icon: Target,
    title: "Use the STAR Method",
    description:
      "For behavioral questions, cover Situation, Task, Action, and Result clearly in 60–90 seconds.",
  },
  {
    icon: Lightbulb,
    title: "Think Out Loud",
    description:
      "Even on technical questions, briefly explain your trade-offs and reasoning—AI rewards structured clarity.",
  },
  {
    icon: RefreshCw,
    title: "Review & Retake",
    description:
      "Open the Question Bank after your session, study the sample answers, and retake the round until it feels effortless.",
  },
];

const CHECKLIST = [
  "Use Google Chrome or Microsoft Edge for instant live voice-to-text.",
  "Allow Camera & Microphone access when your browser prompts.",
  "Sit in a quiet, well-lit spot for clearer speech recognition.",
  "Click 'Save Answer' or move straight to 'Next Question' to auto-save.",
];

function HowItWorks() {
  return (
    <div className="py-10 px-2 md:px-6 overflow-x-hidden">
      {/* Header */}
      <Reveal className="text-center max-w-2xl mx-auto">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-4 py-1 text-xs font-semibold uppercase tracking-wide text-primary">
          <Sparkles className="h-3.5 w-3.5" />
          Step-by-Step Guide
        </span>
        <h2 className="mt-4 font-extrabold text-3xl md:text-4xl text-gray-900">
          How <span className="text-primary">AI Interview Mocker</span> Works
        </h2>
        <p className="mt-3 text-gray-500">
          From entering your job role to reviewing personalized AI ratings—go
          through a complete mock interview in just 4 smooth steps.
        </p>
      </Reveal>

      {/* 4-Step Animated Grid */}
      <div className="relative mt-12 grid grid-cols-1 gap-7 md:grid-cols-2">
        {STEPS.map((step, index) => {
          const Icon = step.icon;
          return (
            <Reveal key={step.number} delay={index * 100}>
              <div className="group h-full rounded-2xl border border-gray-200 bg-white p-8 shadow-sm transition-all duration-300 hover:-translate-y-2 hover:border-primary/40 hover:shadow-xl hover:shadow-primary/10">
                <div className="flex items-center justify-between">
                  <div className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 text-primary transition-all duration-300 group-hover:bg-primary group-hover:text-white group-hover:scale-110">
                    <Icon className="h-6 w-6" />
                  </div>
                  <span className="text-3xl font-extrabold text-primary/20 transition-colors group-hover:text-primary/50">
                    {step.number}
                  </span>
                </div>

                <h3 className="mt-5 text-xl font-bold text-gray-900">
                  {step.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-gray-600">
                  {step.description}
                </p>

                <ul className="mt-5 space-y-2 border-t border-gray-100 pt-4">
                  {step.points.map((point) => (
                    <li
                      key={point}
                      className="flex items-start gap-2 text-xs md:text-sm text-gray-700"
                    >
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </Reveal>
          );
        })}
      </div>

      {/* Pro Tips */}
      <div className="mt-16">
        <Reveal className="text-center max-w-xl mx-auto">
          <h3 className="text-2xl md:text-3xl font-extrabold text-gray-900">
            Pro Tips for Higher AI Ratings
          </h3>
          <p className="mt-2 text-sm text-gray-500">
            Small habits that immediately elevate both your mock score and real
            interview performance
          </p>
        </Reveal>

        <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-3">
          {TIPS.map((tip, idx) => {
            const Icon = tip.icon;
            return (
              <Reveal key={tip.title} delay={idx * 90}>
                <div className="group h-full rounded-2xl border border-gray-200 bg-gray-50 p-6 transition-all duration-300 hover:-translate-y-1.5 hover:bg-white hover:border-primary/40 hover:shadow-lg">
                  <div className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-white text-primary shadow-sm transition-transform duration-300 group-hover:scale-110">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h4 className="mt-4 text-base font-bold text-gray-900">
                    {tip.title}
                  </h4>
                  <p className="mt-1.5 text-sm leading-relaxed text-gray-600">
                    {tip.description}
                  </p>
                </div>
              </Reveal>
            );
          })}
        </div>
      </div>

      {/* Quick Readiness Checklist */}
      <Reveal delay={100} className="mt-14">
        <div className="rounded-2xl border border-blue-100 bg-blue-50/70 p-7 md:p-9">
          <div className="flex items-center gap-2 text-primary font-bold text-lg">
            <ShieldCheck className="h-5 w-5" />
            <span>Quick Setup Checklist Before You Start</span>
          </div>
          <div className="mt-5 grid grid-cols-1 gap-3 md:grid-cols-2">
            {CHECKLIST.map((item) => (
              <div
                key={item}
                className="flex items-start gap-2.5 rounded-xl bg-white/90 p-3.5 text-sm text-gray-700 shadow-sm"
              >
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-green-600" />
                <span>{item}</span>
              </div>
            ))}
          </div>
        </div>
      </Reveal>

      {/* CTA Banner */}
      <Reveal delay={120} className="mt-14">
        <div className="flex flex-col items-center justify-between gap-6 rounded-2xl border border-gray-200 bg-white px-8 py-9 shadow-sm transition-shadow duration-300 hover:shadow-md md:flex-row md:px-10">
          <div className="text-center md:text-left">
            <h3 className="text-xl md:text-2xl font-semibold tracking-tight text-gray-900">
              Ready for Your First Mock Round?
            </h3>
            <p className="mt-1.5 text-sm text-gray-500">
              Jump into the Dashboard and generate tailored interview questions
              in seconds.
            </p>
          </div>
          <div className="flex shrink-0 flex-wrap justify-center gap-3">
            <Link to="/dashboard">
              <Button size="lg" className="font-medium">
                Go to Dashboard <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </Link>
            <Link to="/dashboard/questions">
              <Button size="lg" variant="outline" className="font-medium">
                Browse Questions
              </Button>
            </Link>
          </div>
        </div>
      </Reveal>
    </div>
  );
}

export default HowItWorks;
