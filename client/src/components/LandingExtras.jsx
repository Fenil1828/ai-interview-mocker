import React from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  Award,
  BookOpen,
  Camera,
  CheckCircle2,
  ChevronDown,
  Clock,
  Mic,
  RefreshCw,
  Sparkles,
  Volume2,
} from "lucide-react";
import Reveal from "@/components/Reveal";
import ReviewSection from "@/components/ReviewSection";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";

const STATS = [
  { value: "200+", label: "Mock Sessions Completed" },
  { value: "95%", label: "Reported Confidence Boost" },
  { value: "0ms", label: "Live Speech-to-Text Sync" },
  { value: "24/7", label: "Instant AI Coaching" },
];

const FEATURES = [
  {
    icon: Mic,
    title: "Real-Time Voice Typing",
    description:
      "Speak naturally and watch every word appear instantly in the answer box with live sound-wave feedback and word count.",
  },
  {
    icon: Sparkles,
    title: "AI Rating & Feedback",
    description:
      "Receive tailored scores, sample answers, and actionable 3–5 line improvement tips powered by Gemini AI.",
  },
  {
    icon: Camera,
    title: "Smart Laptop Camera",
    description:
      "Practice eye contact and posture using your laptop webcam with automatic virtual-camera detection and selector.",
  },
  {
    icon: Volume2,
    title: "Voice Read-Aloud Questions",
    description:
      "Click the speaker icon to hear each interview question read out loud, just like a real live recruiter call.",
  },
  {
    icon: BookOpen,
    title: "Saved Question Bank",
    description:
      "Every generated question and sample answer is saved to your account so you can review and practice anytime.",
  },
  {
    icon: RefreshCw,
    title: "Unlimited Retakes",
    description:
      "Retake any mock interview, refine your answers, and watch your confidence and ratings climb before the big day.",
  },
];

const ROLES = [
  "Full Stack Developer",
  "Frontend Engineer",
  "Backend Developer",
  "React & Node.js",
  "Python Developer",
  "Java Developer",
  "Data Scientist",
  "Product Manager",
  "UI/UX Designer",
  "DevOps Engineer",
  "QA Automation",
  "Mobile App Developer",
];

const FAQS = [
  {
    q: "Do you record or store my webcam video?",
    a: "Never. Your webcam feed stays strictly inside your browser for live practice. Only your text answers and AI feedback are saved to your account.",
  },
  {
    q: "Can I type my answer instead of using a microphone?",
    a: "Yes. You can speak with instant real-time voice-to-text, edit the transcript directly, or type your answer manually before saving.",
  },
  {
    q: "How are the interview questions generated?",
    a: "Enter your target role, tech stack/job description, and years of experience on the Dashboard. Gemini AI generates customized questions and ideal answers in seconds.",
  },
  {
    q: "Can I retake an interview and review past feedback?",
    a: "Yes. Every mock interview is stored in your Dashboard and Question Bank, so you can retake sessions or open previous feedback reports anytime.",
  },
];

function LandingExtras() {
  return (
    <div className="overflow-x-hidden">
      {/* Animated Stats Strip */}
      <section className="relative bg-gray-50 border-y border-gray-200/80 py-14 px-4">
        <div className="mx-auto max-w-screen-xl">
          <div className="grid grid-cols-2 gap-6 md:grid-cols-4">
            {STATS.map((stat, idx) => (
              <Reveal key={stat.label} delay={idx * 90}>
                <div className="group rounded-2xl border border-gray-200 bg-white p-6 text-center shadow-sm transition-all duration-300 hover:-translate-y-1.5 hover:border-primary/40 hover:shadow-lg hover:shadow-primary/10">
                  <div className="text-3xl md:text-4xl font-extrabold text-primary transition-transform duration-300 group-hover:scale-105">
                    {stat.value}
                  </div>
                  <p className="mt-2 text-sm font-medium text-gray-600">
                    {stat.label}
                  </p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Feature Highlights Grid */}
      <section className="bg-white py-20 px-4">
        <div className="mx-auto max-w-screen-xl">
          <Reveal className="text-center max-w-2xl mx-auto">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-4 py-1 text-xs font-semibold uppercase tracking-wide text-primary">
              <Sparkles className="h-3.5 w-3.5" />
              Powerful Features
            </span>
            <h2 className="mt-4 text-3xl md:text-4xl font-extrabold text-gray-900">
              Everything You Need to Walk In Ready
            </h2>
            <p className="mt-3 text-gray-500">
              Built for realistic interview practice with instant voice input,
              live video preview, and personalized AI coaching.
            </p>
          </Reveal>

          <div className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map((feature, idx) => {
              const Icon = feature.icon;
              return (
                <Reveal key={feature.title} delay={idx * 75}>
                  <div className="group h-full rounded-2xl border border-gray-200 bg-white p-7 shadow-sm transition-all duration-300 hover:-translate-y-2 hover:border-primary/40 hover:shadow-xl hover:shadow-primary/10">
                    <div className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 text-primary transition-all duration-300 group-hover:bg-primary group-hover:text-white group-hover:scale-110">
                      <Icon className="h-6 w-6" />
                    </div>
                    <h3 className="mt-5 text-lg font-bold text-gray-900">
                      {feature.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-gray-600">
                      {feature.description}
                    </p>
                  </div>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* Interactive Live AI Coaching Preview */}
      <section className="relative bg-gray-50 border-y border-gray-200/80 py-20 px-4 overflow-hidden">
        <div className="pointer-events-none absolute -top-24 -right-24 h-72 w-72 rounded-full bg-primary/10 blur-3xl animate-float-slow" />
        <div className="pointer-events-none absolute -bottom-24 -left-24 h-72 w-72 rounded-full bg-pink-500/10 blur-3xl animate-float-reverse" />

        <div className="relative mx-auto max-w-screen-xl grid grid-cols-1 items-center gap-12 lg:grid-cols-2">
          <Reveal>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-pink-50 px-4 py-1 text-xs font-semibold uppercase tracking-wide text-pink-600 border border-pink-200">
              <Award className="h-3.5 w-3.5" />
              Instant AI Evaluation
            </span>
            <h2 className="mt-4 text-3xl md:text-4xl font-extrabold text-gray-900 leading-tight">
              Turn Every Practice Answer Into Clear Action Steps
            </h2>
            <p className="mt-4 text-gray-600 leading-relaxed">
              Stop guessing how well you answered. After every mock session, get
              a side-by-side comparison of your response, an ideal sample
              answer, and focused coaching feedback.
            </p>
            <ul className="mt-6 space-y-3">
              {[
                "Instant score and concise 3–5 line feedback per answer",
                "Compare your spoken answer against an ideal response",
                "Auto-saves answers when switching questions or finishing",
              ].map((point) => (
                <li
                  key={point}
                  className="flex items-start gap-2.5 text-sm text-gray-700"
                >
                  <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-primary" />
                  <span>{point}</span>
                </li>
              ))}
            </ul>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                to="/dashboard"
                className="inline-flex items-center gap-2 rounded-lg bg-primary px-6 py-3 text-sm font-semibold text-white shadow-md transition-all duration-200 hover:-translate-y-0.5 hover:bg-primary/90 hover:shadow-lg"
              >
                Try a Mock Interview
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/dashboard/questions"
                className="inline-flex items-center gap-2 rounded-lg border border-gray-300 bg-white px-6 py-3 text-sm font-semibold text-gray-800 transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/40 hover:text-primary"
              >
                View Question Bank
              </Link>
            </div>
          </Reveal>

          <Reveal delay={150}>
            <div className="relative mx-auto max-w-lg animate-float-slow">
              <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-xl shadow-primary/10">
                <div className="flex items-center justify-between border-b border-gray-100 pb-4">
                  <div className="flex items-center gap-2">
                    <span className="h-2.5 w-2.5 rounded-full bg-red-400" />
                    <span className="h-2.5 w-2.5 rounded-full bg-yellow-400" />
                    <span className="h-2.5 w-2.5 rounded-full bg-green-400" />
                    <span className="ml-2 text-xs font-semibold text-gray-500">
                      AI Feedback Report
                    </span>
                  </div>
                  <span className="inline-flex items-center gap-1 rounded-full bg-green-50 px-2.5 py-0.5 text-xs font-bold text-green-700 border border-green-200">
                    Rating: 4.5 / 5
                  </span>
                </div>

                <div className="mt-4 space-y-3 text-left">
                  <div className="rounded-lg bg-secondary p-3">
                    <p className="text-[11px] font-semibold uppercase text-gray-500">
                      Question #1
                    </p>
                    <p className="mt-1 text-sm font-medium text-gray-900">
                      How do you optimize rendering performance in a large React
                      application?
                    </p>
                  </div>

                  <div className="rounded-lg border border-blue-100 bg-blue-50 p-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-primary">
                        AI Feedback
                      </span>
                      <span className="inline-flex items-center gap-1 text-[11px] text-primary/70">
                        <Clock className="h-3 w-3" /> Just now
                      </span>
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-gray-700">
                      Strong explanation of memoization and code splitting. Next
                      time, mention profiling with React DevTools and
                      virtualizing long lists to make your answer stand out even
                      more.
                    </p>
                  </div>

                  <div className="flex items-center justify-between rounded-lg border border-gray-200 px-3 py-2">
                    <span className="text-xs font-medium text-gray-600">
                      Live Mic Capture
                    </span>
                    <div className="flex h-4 items-end gap-[3px]">
                      {[0, 0.15, 0.3, 0.1, 0.25, 0.4].map((delay, i) => (
                        <span
                          key={i}
                          className="h-4 w-[3px] rounded-full bg-primary animate-voice-wave"
                          style={{ animationDelay: `${delay}s` }}
                        />
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* Popular Roles Chips */}
      <section className="bg-white py-20 px-4">
        <div className="mx-auto max-w-screen-xl text-center">
          <Reveal>
            <h2 className="text-3xl font-extrabold text-gray-900">
              Practice for Any Role
            </h2>
            <p className="mt-2 text-gray-500">
              Pick a role or enter your own custom job description on the
              Dashboard
            </p>
          </Reveal>

          <Reveal delay={120}>
            <div className="mt-8 flex flex-wrap justify-center gap-3 max-w-4xl mx-auto">
              {ROLES.map((role) => (
                <Link
                  key={role}
                  to="/dashboard"
                  className="rounded-full border border-gray-200 bg-gray-50 px-5 py-2.5 text-sm font-medium text-gray-700 transition-all duration-200 hover:-translate-y-0.5 hover:border-primary hover:bg-primary hover:text-white hover:shadow-md hover:shadow-primary/20"
                >
                  {role}
                </Link>
              ))}
            </div>
          </Reveal>
        </div>
      </section>

      {/* Testimonials Auto Slider + Live Manual Review Submission */}
      <ReviewSection />

      {/* FAQ Accordion */}
      <section className="bg-white py-20 px-4">
        <div className="mx-auto max-w-3xl">
          <Reveal className="text-center">
            <h2 className="text-3xl font-extrabold text-gray-900">
              Frequently Asked Questions
            </h2>
            <p className="mt-2 text-gray-500">
              Quick answers about how Kovai works
            </p>
          </Reveal>

          <div className="mt-10 space-y-3">
            {FAQS.map((faq, idx) => (
              <Reveal key={faq.q} delay={idx * 60}>
                <Collapsible className="group rounded-xl border border-gray-200 bg-white shadow-sm transition-colors hover:border-primary/40">
                  <CollapsibleTrigger className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left text-sm md:text-base font-semibold text-gray-900">
                    <span>{faq.q}</span>
                    <ChevronDown className="h-5 w-5 shrink-0 text-gray-500 transition-transform duration-200 group-data-[state=open]:rotate-180" />
                  </CollapsibleTrigger>
                  <CollapsibleContent className="px-5 pb-4 text-sm leading-relaxed text-gray-600">
                    {faq.a}
                  </CollapsibleContent>
                </Collapsible>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Final Minimalist CTA */}
      <section className="px-4 pb-20">
        <Reveal>
          <div className="mx-auto flex max-w-screen-xl flex-col items-center justify-between gap-6 rounded-2xl border border-gray-200 bg-white px-8 py-10 shadow-sm transition-shadow duration-300 hover:shadow-md md:flex-row md:px-12 md:py-12">
            <div className="text-center md:text-left">
              <h2 className="text-2xl md:text-3xl font-semibold tracking-tight text-gray-900">
                Ready to Ace Your Next Interview?
              </h2>
              <p className="mt-2 max-w-xl text-sm md:text-base text-gray-500">
                Start a personalized mock interview in under 30 seconds with live
                voice transcription and instant AI feedback.
              </p>
            </div>
            <div className="flex shrink-0 flex-wrap justify-center gap-3">
              <Link
                to="/dashboard"
                className="inline-flex items-center gap-2 rounded-lg bg-primary px-6 py-3 text-sm font-medium text-white transition-colors hover:bg-primary/90"
              >
                Start Practicing Free
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/dashboard/upgrade"
                className="inline-flex items-center gap-2 rounded-lg border border-gray-300 bg-white px-6 py-3 text-sm font-medium text-gray-700 transition-colors hover:border-gray-400 hover:bg-gray-50"
              >
                View Plans
              </Link>
            </div>
          </div>
        </Reveal>
      </section>

      {/* Footer */}
      <footer className="border-t border-gray-200 bg-secondary py-10 px-4">
        <div className="mx-auto flex max-w-screen-xl flex-col items-center justify-between gap-6 md:flex-row">
          <Link to="/" className="flex items-center gap-2">
            <img src="/logo.svg" alt="Kovai" className="h-8 w-auto" />
          </Link>
          <div className="flex flex-wrap justify-center gap-6 text-sm text-gray-600">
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
              to="/dashboard/questions"
              className="hover:text-primary transition-colors"
            >
              Questions
            </Link>
            <Link
              to="/dashboard/analytics"
              className="hover:text-primary transition-colors"
            >
              Analytics
            </Link>
            <Link
              to="/dashboard/upgrade"
              className="hover:text-primary transition-colors"
            >
              Upgrade
            </Link>
            <Link
              to="/dashboard/how"
              className="hover:text-primary transition-colors"
            >
              How it Works?
            </Link>
            <Link
              to="/contact"
              className="hover:text-primary transition-colors"
            >
              Contact
            </Link>
            <Link
              to="/sign-in"
              className="hover:text-primary transition-colors"
            >
              Sign In
            </Link>
          </div>
          <p className="text-xs text-gray-500">
            © {new Date().getFullYear()} Kovai. All rights
            reserved.
          </p>
        </div>
      </footer>
    </div>
  );
}

export default LandingExtras;
