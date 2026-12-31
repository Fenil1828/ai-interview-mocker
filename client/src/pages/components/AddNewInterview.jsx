import React, { useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  FileText,
  LoaderCircle,
  Lock,
  Plus,
  Sparkles,
  Upload,
  X,
} from "lucide-react";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useApi } from "@/lib/api";

const ROUND_TYPES = [
  "Technical",
  "HR / Behavioral",
  "System Design",
  "Rapid Fire",
];
const DIFFICULTIES = ["Beginner", "Intermediate", "Senior"];
const TIMER_OPTIONS = [
  { label: "Off", value: 0 },
  { label: "60s", value: 60 },
  { label: "90s", value: 90 },
  { label: "120s", value: 120 },
];

function AddNewInterview({ billingStatus }) {
  const [openDailog, setOpenDailog] = useState(false);
  const [openLimitDialog, setOpenLimitDialog] = useState(false);
  const [jobPosition, setJobPosition] = useState("");
  const [jobDesc, setJobDesc] = useState("");
  const [jobExperience, setJobExperience] = useState("");
  const [roundType, setRoundType] = useState("Technical");
  const [difficulty, setDifficulty] = useState("Intermediate");
  const [timerSeconds, setTimerSeconds] = useState(90);
  const [resumeData, setResumeData] = useState(null); // { fileName, text, wordCount, pageCount }
  const [parsingPdf, setParsingPdf] = useState(false);
  const [dragActive, setDragActive] = useState(false);
  const [loading, setLoading] = useState(false);
  const fileInputRef = useRef(null);
  const navigate = useNavigate();
  const apiRequest = useApi();

  const limitReached = Boolean(billingStatus?.limitReached);

  const handleCardClick = () => {
    if (limitReached) {
      toast.error(
        `You've used all ${billingStatus.freeLimit} free mock interviews. Upgrade to Pro to continue.`
      );
      setOpenLimitDialog(true);
      return;
    }
    setOpenDailog(true);
  };

  const handleResumeFile = async (file) => {
    if (!file) return;
    setParsingPdf(true);
    try {
      const { extractTextFromPdf } = await import("@/lib/resumeParser");
      const parsed = await extractTextFromPdf(file);
      setResumeData({
        fileName: file.name,
        text: parsed.text,
        wordCount: parsed.wordCount,
        pageCount: parsed.pageCount,
      });
      toast.success(
        `Resume analyzed (${parsed.wordCount} words across ${parsed.pageCount} page${
          parsed.pageCount > 1 ? "s" : ""
        })`
      );
    } catch (err) {
      console.error("PDF parse error:", err);
      toast.error(err.message || "Failed to read PDF resume");
    } finally {
      setParsingPdf(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    const file = e.dataTransfer?.files?.[0];
    if (file) handleResumeFile(file);
  };

  const onSubmit = async (e) => {
    setLoading(true);
    e.preventDefault();
    try {
      const resp = await apiRequest("/api/interviews", {
        method: "POST",
        body: JSON.stringify({
          jobPosition,
          jobDesc,
          jobExperience,
          roundType,
          difficulty,
          timerSeconds,
          resumeText: resumeData?.text || "",
          resumeFileName: resumeData?.fileName || "",
        }),
      });

      if (resp?.mockId) {
        setOpenDailog(false);
        navigate("/dashboard/interview/" + resp.mockId);
      } else {
        toast.error("Failed to create interview");
      }
    } catch (err) {
      console.error("Create interview error:", err);
      if (err.status === 403) {
        setOpenDailog(false);
        setOpenLimitDialog(true);
      }
      toast.error(err.message || "Error generating interview questions");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="h-full">
      <button
        type="button"
        onClick={handleCardClick}
        className={`group flex h-full w-full flex-col justify-between rounded-2xl border p-6 text-left shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:shadow-md ${
          limitReached
            ? "border-amber-200 bg-amber-50/50 hover:border-amber-300"
            : "border-dashed border-primary/35 bg-white hover:border-primary hover:bg-primary/[0.02]"
        }`}
      >
        <div className="flex items-start justify-between gap-4">
          <div
            className={`inline-flex h-11 w-11 items-center justify-center rounded-xl transition-all duration-300 ${
              limitReached
                ? "bg-amber-100 text-amber-700"
                : "bg-primary/10 text-primary group-hover:bg-primary group-hover:text-white group-hover:scale-105"
            }`}
          >
            {limitReached ? (
              <Lock className="h-5 w-5" />
            ) : (
              <Plus className="h-5 w-5" />
            )}
          </div>
          <span
            className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-medium ${
              limitReached
                ? "bg-amber-100 text-amber-800"
                : "bg-gray-100 text-gray-600"
            }`}
          >
            <Sparkles className="h-3 w-3" />
            {limitReached ? "Limit reached" : "AI + Resume Ready"}
          </span>
        </div>

        <div className="mt-6">
          <h2 className="text-lg font-semibold tracking-tight text-gray-900">
            {limitReached
              ? "Free Plan Limit Reached"
              : "Start a New Mock Interview"}
          </h2>
          <p className="mt-1.5 text-sm text-gray-500">
            {limitReached
              ? `You've completed all ${
                  billingStatus?.freeLimit || 3
                } free rounds. Upgrade to Pro for unlimited interviews.`
              : "Upload your resume (PDF) or enter a role — Kovai generates personalized AI deep-dive questions."}
          </p>
        </div>

        <div className="mt-6 flex items-center gap-2 text-sm font-semibold text-primary">
          <span>{limitReached ? "Upgrade to Pro" : "Create Interview"}</span>
          <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
        </div>
      </button>

      {/* Upgrade Limit Reached Modal */}
      <Dialog open={openLimitDialog} onOpenChange={setOpenLimitDialog}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-primary/10 text-primary">
              <Lock className="h-6 w-6" />
            </div>
            <DialogTitle className="text-center text-xl">
              Free Plan Limit Reached
            </DialogTitle>
            <DialogDescription className="text-center text-sm text-gray-600 pt-1">
              You have used all{" "}
              <strong>{billingStatus?.freeLimit || 3} free mock interviews</strong>
              . Upgrade to <strong>Pro (₹699/month)</strong> for unlimited mock
              interviews, the full question bank, and priority support.
            </DialogDescription>
          </DialogHeader>
          <div className="mt-4 flex flex-col gap-2.5 sm:flex-row sm:justify-end">
            <Button
              type="button"
              variant="outline"
              onClick={() => setOpenLimitDialog(false)}
            >
              Maybe Later
            </Button>
            <Button
              type="button"
              onClick={() => {
                setOpenLimitDialog(false);
                navigate("/dashboard/upgrade");
              }}
            >
              Upgrade to Pro <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* New Interview Form Dialog */}
      <Dialog open={openDailog} onOpenChange={setOpenDailog}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-2xl">
              Configure Your Mock Interview
            </DialogTitle>
            <DialogDescription asChild>
              <form onSubmit={onSubmit} className="space-y-4 pt-1 text-gray-700">
                <p className="text-sm text-gray-500">
                  Optionally upload your PDF resume so AI asks deep follow-up
                  questions about your real projects &amp; experience.
                </p>

                {/* Resume PDF Upload Zone */}
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="text-xs font-semibold text-gray-700">
                      Resume PDF{" "}
                      <span className="font-normal text-gray-400">
                        (optional — highly recommended)
                      </span>
                    </label>
                    {resumeData && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-emerald-700 border border-emerald-200">
                        <CheckCircle2 className="h-3 w-3" />
                        Personalized Mode
                      </span>
                    )}
                  </div>

                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="application/pdf,.pdf"
                    className="hidden"
                    onChange={(e) => handleResumeFile(e.target.files?.[0])}
                  />

                  <AnimatePresence mode="wait">
                    {resumeData ? (
                      <motion.div
                        key="resume-ready"
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -4 }}
                        className="flex items-center justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50/70 p-3.5"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white text-emerald-600 shadow-sm">
                            <FileText className="h-4 w-4" />
                          </div>
                          <div className="min-w-0">
                            <p className="text-xs font-semibold text-gray-900 truncate">
                              {resumeData.fileName}
                            </p>
                            <p className="text-[11px] text-emerald-700">
                              {resumeData.wordCount} words extracted •{" "}
                              {resumeData.pageCount} page
                              {resumeData.pageCount > 1 ? "s" : ""}
                            </p>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => setResumeData(null)}
                          className="rounded-lg p-1.5 text-gray-500 transition-colors hover:bg-white hover:text-red-600"
                          aria-label="Remove resume"
                        >
                          <X className="h-4 w-4" />
                        </button>
                      </motion.div>
                    ) : (
                      <motion.div
                        key="resume-drop"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onDragOver={(e) => {
                          e.preventDefault();
                          setDragActive(true);
                        }}
                        onDragLeave={() => setDragActive(false)}
                        onDrop={handleDrop}
                        onClick={() =>
                          !parsingPdf && fileInputRef.current?.click()
                        }
                        className={`flex cursor-pointer items-center justify-center gap-3 rounded-xl border-2 border-dashed p-4 text-center transition-all duration-200 ${
                          dragActive
                            ? "border-primary bg-primary/5 scale-[1.01]"
                            : "border-gray-200 bg-gray-50/70 hover:border-primary/50 hover:bg-white"
                        }`}
                      >
                        {parsingPdf ? (
                          <div className="flex items-center gap-2 text-xs font-medium text-primary">
                            <LoaderCircle className="h-4 w-4 animate-spin" />
                            <span>Reading PDF resume...</span>
                          </div>
                        ) : (
                          <>
                            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white text-primary shadow-sm">
                              <Upload className="h-4 w-4" />
                            </div>
                            <div className="text-left">
                              <p className="text-xs font-semibold text-gray-800">
                                Drop your resume PDF here, or{" "}
                                <span className="text-primary underline">
                                  browse
                                </span>
                              </p>
                              <p className="text-[11px] text-gray-500">
                                Processed privately in your browser (max 8 MB)
                              </p>
                            </div>
                          </>
                        )}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                <div>
                  <label className="text-xs font-semibold text-gray-700">
                    Job Role / Position
                  </label>
                  <Input
                    className="mt-1"
                    placeholder="Ex. Full Stack Developer"
                    required
                    value={jobPosition}
                    onChange={(event) => setJobPosition(event.target.value)}
                  />
                </div>

                <div>
                  <label className="text-xs font-semibold text-gray-700">
                    Job Description / Tech Stack
                  </label>
                  <Textarea
                    className="mt-1"
                    rows={2}
                    placeholder="Ex. React, Node.js, MongoDB, REST APIs"
                    required
                    value={jobDesc}
                    onChange={(event) => setJobDesc(event.target.value)}
                  />
                </div>

                <div>
                  <label className="text-xs font-semibold text-gray-700">
                    Years of Experience
                  </label>
                  <Input
                    className="mt-1"
                    placeholder="Ex. 3"
                    type="number"
                    min="0"
                    max="60"
                    required
                    value={jobExperience}
                    onChange={(event) => setJobExperience(event.target.value)}
                  />
                </div>

                {/* Round Type Selector */}
                <div>
                  <label className="text-xs font-semibold text-gray-700">
                    Round Type
                  </label>
                  <div className="mt-1.5 flex flex-wrap gap-2">
                    {ROUND_TYPES.map((type) => (
                      <button
                        key={type}
                        type="button"
                        onClick={() => setRoundType(type)}
                        className={`rounded-full border px-3.5 py-1.5 text-xs font-medium transition-all duration-150 ${
                          roundType === type
                            ? "border-primary bg-primary text-white shadow-sm"
                            : "border-gray-200 bg-gray-50 text-gray-700 hover:border-gray-300 hover:bg-white"
                        }`}
                      >
                        {type}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Difficulty & Timer Row */}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="text-xs font-semibold text-gray-700">
                      Difficulty
                    </label>
                    <div className="mt-1.5 flex gap-2">
                      {DIFFICULTIES.map((level) => (
                        <button
                          key={level}
                          type="button"
                          onClick={() => setDifficulty(level)}
                          className={`flex-1 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-all duration-150 ${
                            difficulty === level
                              ? "border-primary bg-primary/10 text-primary"
                              : "border-gray-200 bg-gray-50 text-gray-600 hover:bg-white"
                          }`}
                        >
                          {level}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="flex items-center gap-1 text-xs font-semibold text-gray-700">
                      <Clock className="h-3.5 w-3.5 text-gray-400" />
                      Timer per Question
                    </label>
                    <div className="mt-1.5 flex gap-2">
                      {TIMER_OPTIONS.map((opt) => (
                        <button
                          key={opt.value}
                          type="button"
                          onClick={() => setTimerSeconds(opt.value)}
                          className={`flex-1 rounded-lg border px-2 py-1.5 text-xs font-medium transition-all duration-150 ${
                            timerSeconds === opt.value
                              ? "border-primary bg-primary/10 text-primary"
                              : "border-gray-200 bg-gray-50 text-gray-600 hover:bg-white"
                          }`}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="flex gap-3 justify-end pt-3 border-t border-gray-100">
                  <Button
                    type="button"
                    variant="ghost"
                    onClick={() => setOpenDailog(false)}
                  >
                    Cancel
                  </Button>
                  <Button type="submit" disabled={loading || parsingPdf}>
                    {loading ? (
                      <>
                        <LoaderCircle className="mr-2 h-4 w-4 animate-spin" />
                        {resumeData
                          ? "Tailoring from Resume..."
                          : "Generating from AI..."}
                      </>
                    ) : (
                      "Start Interview"
                    )}
                  </Button>
                </div>
              </form>
            </DialogDescription>
          </DialogHeader>
        </DialogContent>
      </Dialog>
    </div>
  );
}

export default AddNewInterview;
