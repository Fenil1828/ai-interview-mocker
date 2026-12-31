import React, { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { motion } from "framer-motion";
import {
  Activity,
  AlertTriangle,
  Award,
  ChevronsUpDown,
  Clock,
  Download,
  Gauge,
  MessageSquareText,
} from "lucide-react";
import { toast } from "sonner";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { Button } from "@/components/ui/button";
import { useApi } from "@/lib/api";
import { formatDuration, parseNumericRating } from "@/lib/speechAnalytics";

function Feedback() {
  const { interviewId } = useParams();
  const [feedbackList, setFeedbackList] = useState([]);
  const [interview, setInterview] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [downloading, setDownloading] = useState(false);
  const navigate = useNavigate();
  const apiRequest = useApi();

  useEffect(() => {
    GetFeedback();
  }, [interviewId]);

  const GetFeedback = async () => {
    setLoading(true);
    try {
      const [answersResult, interviewResult] = await Promise.all([
        apiRequest(`/api/answers/${interviewId}`).catch(() => []),
        apiRequest(`/api/interviews/${interviewId}`).catch(() => null),
      ]);

      setFeedbackList(Array.isArray(answersResult) ? answersResult : []);
      if (interviewResult) {
        setInterview(interviewResult);
        try {
          const parsed = JSON.parse(interviewResult.jsonMockResp);
          setQuestions(Array.isArray(parsed) ? parsed : []);
        } catch {
          setQuestions([]);
        }
      }
    } catch (err) {
      console.error("Failed to fetch feedback:", err);
      setFeedbackList([]);
    } finally {
      setLoading(false);
    }
  };

  const summary = useMemo(() => {
    const ratings = feedbackList
      .map((item) => parseNumericRating(item.rating))
      .filter((v) => v != null);
    const avgRating = ratings.length
      ? Number(
          (ratings.reduce((a, b) => a + b, 0) / ratings.length).toFixed(1)
        )
      : null;

    const withMetrics = feedbackList.filter(
      (item) => item.speechMetrics && item.speechMetrics.wordCount > 0
    );
    const avgWpm = withMetrics.length
      ? Math.round(
          withMetrics.reduce((s, i) => s + (i.speechMetrics.wpm || 0), 0) /
            withMetrics.length
        )
      : 0;
    const totalFillers = withMetrics.reduce(
      (s, i) => s + (i.speechMetrics.fillerCount || 0),
      0
    );
    const avgClarity = withMetrics.length
      ? Math.round(
          withMetrics.reduce(
            (s, i) => s + (i.speechMetrics.clarityScore || 0),
            0
          ) / withMetrics.length
        )
      : 0;

    return { avgRating, avgWpm, totalFillers, avgClarity };
  }, [feedbackList]);

  const handleDownloadPdf = async () => {
    if (!feedbackList.length) return;
    setDownloading(true);
    try {
      const { downloadInterviewPdfReport } = await import("@/lib/pdfReport");
      downloadInterviewPdfReport({
        interview,
        feedbackList,
        summary,
      });
      toast.success("PDF report downloaded!");
    } catch (err) {
      console.error("PDF generation failed:", err);
      toast.error("Could not generate PDF report");
    } finally {
      setDownloading(false);
    }
  };

  return (
    <div className="py-10 px-2 md:px-4">
      {loading ? (
        <div className="space-y-4">
          <div className="h-10 w-72 animate-pulse rounded-lg bg-gray-200" />
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-5">
            {[1, 2, 3, 4, 5].map((i) => (
              <div
                key={i}
                className="h-20 animate-pulse rounded-2xl bg-gray-200"
              />
            ))}
          </div>
          <div className="h-14 w-full animate-pulse rounded-xl bg-gray-200" />
        </div>
      ) : feedbackList?.length === 0 ? (
        <div className="mb-6">
          <h2 className="font-bold text-2xl text-gray-900">
            No Saved Answers Yet
            {interview?.jobPosition ? ` for ${interview.jobPosition}` : ""}
          </h2>
          <p className="mt-2 text-sm text-gray-500">
            Click <strong>Answer Questions Now</strong>, record or type your
            answer, and click <strong>Save Answer</strong> (or{" "}
            <strong>Next Question / End Interview</strong> — it saves
            automatically) to unlock AI feedback, speech analytics, and your
            downloadable PDF report.
          </p>

          {questions.length > 0 && (
            <div className="mt-6 space-y-3">
              <h3 className="text-sm font-semibold text-gray-700">
                Generated Questions &amp; Sample Answers ({questions.length})
              </h3>
              {questions.map((item, index) => (
                <Collapsible
                  key={index}
                  className="rounded-xl border border-gray-200 bg-white shadow-sm"
                >
                  <CollapsibleTrigger className="flex w-full items-center justify-between gap-7 p-4 text-left text-sm font-medium">
                    <span>
                      Q{index + 1}. {item.question}
                    </span>
                    <ChevronsUpDown className="h-4 w-4 shrink-0 text-gray-400" />
                  </CollapsibleTrigger>
                  <CollapsibleContent>
                    <div className="flex flex-col gap-2 px-4 pb-4">
                      <p className="rounded-lg border border-amber-200 bg-amber-50 p-2.5 text-xs text-amber-800">
                        Not answered yet — answer this question during the
                        interview to receive your rating, speech metrics, and
                        AI feedback.
                      </p>
                      <p className="rounded-lg border border-green-200 bg-green-50 p-3 text-sm text-green-900">
                        <strong>Sample Answer: </strong>
                        {item.answer}
                      </p>
                    </div>
                  </CollapsibleContent>
                </Collapsible>
              ))}
            </div>
          )}
        </div>
      ) : (
        <>
          {/* Executive Header + Download PDF */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35 }}
            className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between"
          >
            <div>
              <span className="inline-flex items-center rounded-full bg-emerald-50 border border-emerald-200 px-3 py-1 text-xs font-semibold text-emerald-700">
                Report Ready
              </span>
              <h2 className="mt-2.5 text-3xl font-bold tracking-tight text-gray-900">
                Interview Feedback Report
              </h2>
              <p className="mt-1 text-sm text-gray-500">
                {interview?.jobPosition} • {interview?.roundType || "Technical"}{" "}
                • {interview?.difficulty || "Intermediate"}
              </p>
            </div>

            <Button
              onClick={handleDownloadPdf}
              disabled={downloading}
              className="shrink-0 rounded-xl shadow-sm"
            >
              <Download className="mr-2 h-4 w-4" />
              {downloading ? "Generating PDF..." : "Download PDF Report"}
            </Button>
          </motion.div>

          {/* Summary KPI Grid */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.08 }}
            className="mt-7 grid grid-cols-2 gap-3 sm:grid-cols-5"
          >
            {[
              {
                label: "Overall Rating",
                value:
                  summary.avgRating != null ? `${summary.avgRating}/5` : "—",
                icon: Award,
                highlight: true,
              },
              {
                label: "Answered",
                value: `${feedbackList.length}${
                  questions.length ? `/${questions.length}` : ""
                }`,
                icon: MessageSquareText,
              },
              {
                label: "Avg Pace",
                value: summary.avgWpm > 0 ? `${summary.avgWpm} wpm` : "—",
                icon: Gauge,
              },
              {
                label: "Filler Words",
                value: `${summary.totalFillers}`,
                icon: AlertTriangle,
              },
              {
                label: "Avg Clarity",
                value: summary.avgClarity > 0 ? `${summary.avgClarity}%` : "—",
                icon: Activity,
              },
            ].map((kpi) => {
              const Icon = kpi.icon;
              return (
                <div
                  key={kpi.label}
                  className={`rounded-2xl border p-4 shadow-sm ${
                    kpi.highlight
                      ? "border-primary/40 bg-primary/[0.04]"
                      : "border-gray-200 bg-white"
                  }`}
                >
                  <div className="flex items-center justify-between text-gray-500">
                    <span className="text-[11px] font-medium">
                      {kpi.label}
                    </span>
                    <Icon
                      className={`h-4 w-4 ${
                        kpi.highlight ? "text-primary" : "text-gray-400"
                      }`}
                    />
                  </div>
                  <p
                    className={`mt-2 text-2xl font-bold tracking-tight tabular-nums ${
                      kpi.highlight ? "text-primary" : "text-gray-900"
                    }`}
                  >
                    {kpi.value}
                  </p>
                </div>
              );
            })}
          </motion.div>

          {/* Question-by-Question Collapsible Cards */}
          <div className="mt-8 space-y-4">
            {feedbackList.map((item, index) => {
              const sm = item.speechMetrics;
              return (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3, delay: Math.min(index * 0.05, 0.25) }}
                >
                  <Collapsible
                    defaultOpen={index === 0}
                    className="rounded-2xl border border-gray-200 bg-white shadow-sm"
                  >
                    <CollapsibleTrigger className="flex w-full items-center justify-between gap-4 p-5 text-left">
                      <div className="flex flex-wrap items-center gap-2.5">
                        <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-bold text-primary">
                          {index + 1}
                        </span>
                        <span className="text-sm font-semibold text-gray-900">
                          {item.question}
                        </span>
                      </div>
                      <div className="flex shrink-0 items-center gap-2.5">
                        <span className="rounded-full bg-primary/10 px-2.5 py-0.5 text-xs font-semibold text-primary">
                          {item.rating}
                        </span>
                        <ChevronsUpDown className="h-4 w-4 text-gray-400" />
                      </div>
                    </CollapsibleTrigger>
                    <CollapsibleContent>
                      <div className="flex flex-col gap-3 border-t border-gray-100 p-5 pt-4">
                        {sm && sm.wordCount > 0 && (
                          <div className="flex flex-wrap items-center gap-2 text-[11px]">
                            <span className="inline-flex items-center gap-1 rounded-full border border-gray-200 bg-gray-50 px-2.5 py-1 font-medium text-gray-700">
                              <Clock className="h-3 w-3" />
                              {formatDuration(sm.durationSec)}
                            </span>
                            <span className="inline-flex items-center gap-1 rounded-full border border-gray-200 bg-gray-50 px-2.5 py-1 font-medium text-gray-700">
                              <Gauge className="h-3 w-3" />
                              {sm.wpm > 0
                                ? `${sm.wpm} WPM (${sm.paceLabel})`
                                : "Typed Answer"}
                            </span>
                            <span
                              className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 font-medium ${
                                (sm.fillerCount || 0) > 2
                                  ? "border-amber-200 bg-amber-50 text-amber-800"
                                  : "border-gray-200 bg-gray-50 text-gray-700"
                              }`}
                            >
                              <AlertTriangle className="h-3 w-3" />
                              {sm.fillerCount || 0} filler
                              {sm.fillerCount === 1 ? "" : "s"}
                            </span>
                            <span className="inline-flex items-center gap-1 rounded-full border border-primary/20 bg-primary/5 px-2.5 py-1 font-semibold text-primary">
                              <Activity className="h-3 w-3" />
                              Clarity {sm.clarityScore ?? 0}%
                            </span>
                          </div>
                        )}

                        <div className="rounded-xl border border-red-100 bg-red-50/70 p-3.5 text-sm text-red-900">
                          <strong className="block text-[11px] uppercase tracking-wide text-red-700 mb-1">
                            Your Answer
                          </strong>
                          {item.userAns}
                        </div>
                        <div className="rounded-xl border border-emerald-100 bg-emerald-50/70 p-3.5 text-sm text-emerald-900">
                          <strong className="block text-[11px] uppercase tracking-wide text-emerald-700 mb-1">
                            Ideal Answer
                          </strong>
                          {item.correctAns}
                        </div>
                        <div className="rounded-xl border border-blue-100 bg-blue-50/70 p-3.5 text-sm text-gray-800">
                          <strong className="block text-[11px] uppercase tracking-wide text-primary mb-1">
                            AI Feedback &amp; Improvement
                          </strong>
                          {item.feedback}
                        </div>
                      </div>
                    </CollapsibleContent>
                  </Collapsible>
                </motion.div>
              );
            })}
          </div>
        </>
      )}

      <div className="mt-8 flex flex-wrap gap-3">
        {feedbackList?.length === 0 && !loading && (
          <Button
            variant="outline"
            onClick={() => navigate(`/dashboard/interview/${interviewId}/start`)}
          >
            Answer Questions Now
          </Button>
        )}
        <Button onClick={() => navigate("/dashboard", { replace: true })}>
          Go Home
        </Button>
      </div>
    </div>
  );
}

export default Feedback;
