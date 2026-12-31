import React, { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useUser } from "@clerk/clerk-react";
import { motion } from "framer-motion";
import {
  ArrowRight,
  BookOpen,
  Compass,
  Crown,
  Layers,
  MessageSquareText,
  Sparkles,
} from "lucide-react";
import AddNewInterview from "./components/AddNewInterview";
import InterviewList from "./components/InterviewList";
import { useApi } from "@/lib/api";

function Dashboard() {
  const { user } = useUser();
  const apiRequest = useApi();
  const [billingStatus, setBillingStatus] = useState(null);
  const [interviews, setInterviews] = useState([]);
  const [loaded, setLoaded] = useState(false);

  const fetchBillingStatus = useCallback(() => {
    apiRequest("/api/payments/status")
      .then((data) => setBillingStatus(data))
      .catch((err) => console.error("Failed to fetch plan status:", err));
  }, [apiRequest]);

  const fetchInterviews = useCallback(() => {
    apiRequest("/api/interviews")
      .then((data) => setInterviews(Array.isArray(data) ? data : []))
      .catch((err) => console.error("Failed to fetch interviews:", err))
      .finally(() => setLoaded(true));
  }, [apiRequest]);

  useEffect(() => {
    fetchBillingStatus();
    if (user) {
      fetchInterviews();
    }
  }, [user, fetchBillingStatus, fetchInterviews]);

  const totalQuestions = useMemo(() => {
    return interviews.reduce((sum, item) => {
      try {
        const parsed = JSON.parse(item.jsonMockResp);
        return sum + (Array.isArray(parsed) ? parsed.length : 0);
      } catch {
        return sum;
      }
    }, 0);
  }, [interviews]);

  const handleDeleted = (mockId) => {
    setInterviews((prev) => prev.filter((item) => item.mockId !== mockId));
    fetchBillingStatus();
  };

  const firstName =
    user?.firstName ||
    user?.fullName?.split(" ")[0] ||
    user?.primaryEmailAddress?.emailAddress?.split("@")[0] ||
    "there";

  const isPro = Boolean(billingStatus?.isPro);
  const freeLimit = billingStatus?.freeLimit || 3;
  const usedCount = billingStatus?.interviewCount ?? interviews.length;
  const usagePercent = Math.min(100, Math.round((usedCount / freeLimit) * 100));

  return (
    <div className="py-8 md:py-10 space-y-8">
      {/* Top Executive Header */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
        className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between"
      >
        <div>
          <p className="text-xs font-medium uppercase tracking-wider text-gray-500">
            Workspace Overview
          </p>
          <h1 className="mt-1 text-2xl sm:text-3xl font-bold tracking-tight text-gray-900">
            Welcome back, <span className="text-primary">{firstName}</span>
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Create tailored AI mock rounds, track feedback, and sharpen your
            interview fluency.
          </p>
        </div>

        {billingStatus && (
          <div className="flex flex-col items-start gap-2 sm:items-end">
            <div
              className={`inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-xs font-medium shadow-sm ${
                isPro
                  ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                  : billingStatus.limitReached
                  ? "border-amber-200 bg-amber-50 text-amber-800"
                  : "border-gray-200 bg-white text-gray-700"
              }`}
            >
              {isPro ? (
                <>
                  <Crown className="h-3.5 w-3.5" />
                  <span>Pro Plan · Unlimited</span>
                </>
              ) : (
                <>
                  <span className="h-2 w-2 rounded-full bg-primary" />
                  <span>
                    Free Plan ·{" "}
                    <strong>
                      {usedCount}/{freeLimit}
                    </strong>{" "}
                    used
                  </span>
                  <Link
                    to="/dashboard/upgrade"
                    className="ml-1 font-semibold text-primary hover:underline"
                  >
                    Upgrade
                  </Link>
                </>
              )}
            </div>
            {!isPro && (
              <div className="h-1.5 w-44 overflow-hidden rounded-full bg-gray-200">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${usagePercent}%` }}
                  transition={{ duration: 0.6, ease: "easeOut" }}
                  className={`h-full rounded-full ${
                    billingStatus.limitReached ? "bg-amber-500" : "bg-primary"
                  }`}
                />
              </div>
            )}
          </div>
        )}
      </motion.div>

      {/* Clean KPI Metrics Row */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {[
          {
            label: "Mock Interviews",
            value: loaded ? interviews.length : "—",
            sub: isPro
              ? "Unlimited rounds unlocked"
              : `${Math.max(0, freeLimit - usedCount)} free remaining`,
            icon: Layers,
            to: null,
          },
          {
            label: "Practice Questions",
            value: loaded ? totalQuestions : "—",
            sub: "Ready in your Question Bank",
            icon: MessageSquareText,
            to: "/dashboard/questions",
          },
          {
            label: "Current Plan",
            value: billingStatus ? (isPro ? "Pro" : "Free") : "—",
            sub: isPro
              ? "Full access active"
              : "Upgrade to ₹699/mo for unlimited",
            icon: Crown,
            to: "/dashboard/upgrade",
          },
        ].map((metric, idx) => {
          const Icon = metric.icon;
          const cardContent = (
            <div className="group flex h-full items-start justify-between rounded-2xl border border-gray-200 bg-white p-5 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-gray-300 hover:shadow-md">
              <div>
                <p className="text-xs font-medium text-gray-500">
                  {metric.label}
                </p>
                <p className="mt-2 text-2xl sm:text-3xl font-bold tracking-tight text-gray-900">
                  {metric.value}
                </p>
                <p className="mt-1 text-xs text-gray-500">{metric.sub}</p>
              </div>
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gray-100 text-gray-600 transition-colors duration-200 group-hover:bg-primary/10 group-hover:text-primary">
                <Icon className="h-5 w-5" />
              </div>
            </div>
          );

          return (
            <motion.div
              key={metric.label}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: 0.4,
                delay: idx * 0.07,
                ease: [0.22, 1, 0.36, 1],
              }}
            >
              {metric.to ? (
                <Link to={metric.to} className="block h-full">
                  {cardContent}
                </Link>
              ) : (
                cardContent
              )}
            </motion.div>
          );
        })}
      </div>

      {/* Primary Action + Quick Links */}
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.18, ease: [0.22, 1, 0.36, 1] }}
        className="grid grid-cols-1 gap-5 lg:grid-cols-3"
      >
        <div className="lg:col-span-2">
          <AddNewInterview billingStatus={billingStatus} />
        </div>

        <div className="flex flex-col justify-between rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
          <div>
            <h2 className="text-sm font-semibold text-gray-900">
              Quick Actions
            </h2>
            <p className="mt-1 text-xs text-gray-500">
              Jump straight to your preparation tools
            </p>
          </div>
          <div className="mt-4 space-y-2">
            {[
              {
                label: "Practice Question Bank",
                desc: "Review all saved Q&As",
                icon: BookOpen,
                to: "/dashboard/questions",
              },
              {
                label: "How Kovai Works",
                desc: "Setup & interview tips",
                icon: Compass,
                to: "/dashboard/how",
              },
              {
                label: isPro ? "Manage Pro Plan" : "Upgrade to Pro",
                desc: isPro ? "Active subscription" : "Unlock unlimited rounds",
                icon: Sparkles,
                to: "/dashboard/upgrade",
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.label}
                  to={item.to}
                  className="group flex items-center justify-between rounded-xl border border-gray-100 bg-gray-50/70 px-3.5 py-2.5 transition-all hover:border-gray-200 hover:bg-white hover:shadow-sm"
                >
                  <div className="flex items-center gap-3">
                    <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-white text-primary shadow-sm">
                      <Icon className="h-4 w-4" />
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-gray-900">
                        {item.label}
                      </p>
                      <p className="text-[11px] text-gray-500">{item.desc}</p>
                    </div>
                  </div>
                  <ArrowRight className="h-3.5 w-3.5 text-gray-400 transition-transform group-hover:translate-x-0.5 group-hover:text-primary" />
                </Link>
              );
            })}
          </div>
        </div>
      </motion.div>

      {/* Previous Mock Interviews List */}
      <InterviewList
        interviewList={interviews}
        loaded={loaded}
        onDeleted={handleDeleted}
      />
    </div>
  );
}

export default Dashboard;
