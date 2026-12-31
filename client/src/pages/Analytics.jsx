import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  Award,
  BarChart3,
  Flame,
  Gauge,
  Layers,
  Target,
  TrendingDown,
  TrendingUp,
} from "lucide-react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ReferenceArea,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Button } from "@/components/ui/button";
import { useApi } from "@/lib/api";

function ChartTooltip({ active, payload, label, suffix = "" }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-xl border border-gray-200 bg-white px-3.5 py-2.5 shadow-lg">
      <p className="text-xs font-semibold text-gray-900 mb-1">{label}</p>
      {payload.map((entry) => (
        <div
          key={entry.dataKey}
          className="flex items-center justify-between gap-4 text-xs"
        >
          <span className="text-gray-500">{entry.name}:</span>
          <span className="font-semibold text-gray-900 tabular-nums">
            {entry.value}
            {suffix}
          </span>
        </div>
      ))}
    </div>
  );
}

function Analytics() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const apiRequest = useApi();

  useEffect(() => {
    apiRequest("/api/analytics")
      .then((res) => setData(res))
      .catch((err) => console.error("Failed to fetch analytics:", err))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="py-10 space-y-6">
        <div className="h-10 w-64 animate-pulse rounded-lg bg-gray-200" />
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-5">
          {[1, 2, 3, 4, 5].map((i) => (
            <div
              key={i}
              className="h-24 animate-pulse rounded-2xl bg-gray-200"
            />
          ))}
        </div>
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
          <div className="h-72 animate-pulse rounded-2xl bg-gray-200" />
          <div className="h-72 animate-pulse rounded-2xl bg-gray-200" />
        </div>
      </div>
    );
  }

  const overview = data?.overview || {};
  const hasAnswers = (overview.totalAnswers || 0) > 0;

  return (
    <div className="py-8 md:py-10 space-y-8">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35 }}
        className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between"
      >
        <div>
          <p className="text-xs font-medium uppercase tracking-wider text-gray-500">
            Performance Insights
          </p>
          <h1 className="mt-1 text-2xl sm:text-3xl font-bold tracking-tight text-gray-900">
            Analytics &amp; Progress
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Real-time trends from your MongoDB interview answers, ratings, and
            speech metrics.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {overview.streakDays > 0 && (
            <div className="inline-flex items-center gap-1.5 rounded-full border border-amber-200 bg-amber-50 px-3.5 py-1.5 text-xs font-semibold text-amber-800 shadow-sm">
              <Flame className="h-3.5 w-3.5 text-amber-600" />
              <span>
                {overview.streakDays}-day streak
              </span>
            </div>
          )}
          <Link to="/dashboard">
            <Button size="sm" className="rounded-xl">
              New Mock Round <ArrowRight className="ml-1.5 h-3.5 w-3.5" />
            </Button>
          </Link>
        </div>
      </motion.div>

      {/* KPI Strip */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-5">
        {[
          {
            label: "Avg Rating",
            value:
              overview.avgRating != null ? `${overview.avgRating}/5` : "—",
            sub: `${overview.totalAnswers || 0} answers scored`,
            icon: Award,
            accent: true,
          },
          {
            label: "Mock Rounds",
            value: overview.totalInterviews || 0,
            sub: `${overview.resumeInterviews || 0} resume-based`,
            icon: Layers,
          },
          {
            label: "Avg Pace",
            value: overview.avgWpm > 0 ? `${overview.avgWpm}` : "—",
            sub: "words per minute",
            icon: Gauge,
          },
          {
            label: "Avg Clarity",
            value: overview.avgClarity > 0 ? `${overview.avgClarity}%` : "—",
            sub: "speech clarity score",
            icon: Activity,
          },
          {
            label: "Total Fillers",
            value: overview.totalFillers ?? 0,
            sub: "across all answers",
            icon: AlertTriangle,
          },
        ].map((kpi, idx) => {
          const Icon = kpi.icon;
          return (
            <motion.div
              key={kpi.label}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, delay: idx * 0.06 }}
              className={`rounded-2xl border p-5 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md ${
                kpi.accent
                  ? "border-primary/40 bg-primary/[0.04]"
                  : "border-gray-200 bg-white"
              }`}
            >
              <div className="flex items-center justify-between text-gray-500">
                <span className="text-[11px] font-medium">{kpi.label}</span>
                <Icon
                  className={`h-4 w-4 ${
                    kpi.accent ? "text-primary" : "text-gray-400"
                  }`}
                />
              </div>
              <p
                className={`mt-2 text-2xl sm:text-3xl font-bold tracking-tight tabular-nums ${
                  kpi.accent ? "text-primary" : "text-gray-900"
                }`}
              >
                {kpi.value}
              </p>
              <p className="mt-1 text-[11px] text-gray-500">{kpi.sub}</p>
            </motion.div>
          );
        })}
      </div>

      {!hasAnswers ? (
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-gray-300 bg-white py-16 px-6 text-center"
        >
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10 text-primary">
            <BarChart3 className="h-7 w-7" />
          </div>
          <h3 className="mt-4 text-lg font-semibold text-gray-900">
            No Analytics Data Yet
          </h3>
          <p className="mt-1.5 max-w-md text-sm text-gray-500">
            Answer at least one mock interview question and save it to unlock
            your rating trend, speaking pace graph, filler-word chart, and
            strongest vs. weakest round insights.
          </p>
          <Link to="/dashboard" className="mt-6">
            <Button>
              Go to Dashboard <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          </Link>
        </motion.div>
      ) : (
        <>
          {/* Strongest vs Weakest Round Insight Strip */}
          {data?.strongestRound && (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <motion.div
                initial={{ opacity: 0, x: -12 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.4, delay: 0.15 }}
                className="flex items-center justify-between rounded-2xl border border-emerald-200 bg-emerald-50/70 p-5"
              >
                <div>
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-emerald-700">
                    <TrendingUp className="h-4 w-4" />
                    Strongest Round Type
                  </div>
                  <p className="mt-1 text-lg font-bold text-gray-900">
                    {data.strongestRound.roundType}
                  </p>
                  <p className="text-xs text-gray-600">
                    {data.strongestRound.answersCount} answers • Clarity{" "}
                    {data.strongestRound.avgClarity}%
                  </p>
                </div>
                <span className="rounded-xl bg-white px-3.5 py-2 text-xl font-bold text-emerald-700 shadow-sm tabular-nums">
                  {data.strongestRound.avgRating}/5
                </span>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, x: 12 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.4, delay: 0.2 }}
                className="flex items-center justify-between rounded-2xl border border-amber-200 bg-amber-50/70 p-5"
              >
                <div>
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-amber-800">
                    {data.weakestRound ? (
                      <TrendingDown className="h-4 w-4" />
                    ) : (
                      <Target className="h-4 w-4" />
                    )}
                    {data.weakestRound ? "Focus Area to Practice" : "Keep Going"}
                  </div>
                  <p className="mt-1 text-lg font-bold text-gray-900">
                    {data.weakestRound
                      ? data.weakestRound.roundType
                      : "Try Another Round Type"}
                  </p>
                  <p className="text-xs text-gray-600">
                    {data.weakestRound
                      ? `${data.weakestRound.answersCount} answers • Clarity ${data.weakestRound.avgClarity}%`
                      : "Practice HR, System Design, or Rapid Fire to compare"}
                  </p>
                </div>
                {data.weakestRound && (
                  <span className="rounded-xl bg-white px-3.5 py-2 text-xl font-bold text-amber-700 shadow-sm tabular-nums">
                    {data.weakestRound.avgRating}/5
                  </span>
                )}
              </motion.div>
            </div>
          )}

          {/* Charts Grid */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            {/* Rating Trend Area Chart */}
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.2 }}
              className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm"
            >
              <div className="mb-4">
                <h3 className="text-base font-semibold text-gray-900">
                  Rating Trend Across Rounds
                </h3>
                <p className="text-xs text-gray-500">
                  Average AI rating per mock interview (out of 5)
                </p>
              </div>
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={data.ratingTrend}>
                    <defs>
                      <linearGradient id="ratingFill" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#4845D2" stopOpacity={0.28} />
                        <stop offset="95%" stopColor="#4845D2" stopOpacity={0.02} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                    <XAxis
                      dataKey="label"
                      tick={{ fontSize: 11, fill: "#6b7280" }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <YAxis
                      domain={[0, 5]}
                      tick={{ fontSize: 11, fill: "#6b7280" }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <Tooltip content={<ChartTooltip suffix="/5" />} />
                    <Area
                      type="monotone"
                      dataKey="rating"
                      name="Avg Rating"
                      stroke="#4845D2"
                      strokeWidth={2.5}
                      fill="url(#ratingFill)"
                      activeDot={{ r: 5, fill: "#4845D2" }}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </motion.div>

            {/* Speaking Pace (WPM) Line Chart */}
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.25 }}
              className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm"
            >
              <div className="mb-4">
                <h3 className="text-base font-semibold text-gray-900">
                  Speaking Pace (WPM) Trend
                </h3>
                <p className="text-xs text-gray-500">
                  Shaded green band marks the ideal 105–160 WPM zone
                </p>
              </div>
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={data.ratingTrend}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                    <ReferenceArea
                      y1={105}
                      y2={160}
                      fill="#10b981"
                      fillOpacity={0.08}
                    />
                    <XAxis
                      dataKey="label"
                      tick={{ fontSize: 11, fill: "#6b7280" }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <YAxis
                      tick={{ fontSize: 11, fill: "#6b7280" }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <Tooltip content={<ChartTooltip suffix=" wpm" />} />
                    <Line
                      type="monotone"
                      dataKey="wpm"
                      name="Avg Pace"
                      stroke="#10b981"
                      strokeWidth={2.5}
                      dot={{ r: 4, fill: "#10b981" }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </motion.div>

            {/* Performance by Round Type Bar Chart */}
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.3 }}
              className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm"
            >
              <div className="mb-4">
                <h3 className="text-base font-semibold text-gray-900">
                  Average Rating by Round Type
                </h3>
                <p className="text-xs text-gray-500">
                  Compare Technical, HR, System Design &amp; Rapid Fire scores
                </p>
              </div>
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={data.roundBreakdown}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                    <XAxis
                      dataKey="roundType"
                      tick={{ fontSize: 11, fill: "#6b7280" }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <YAxis
                      domain={[0, 5]}
                      tick={{ fontSize: 11, fill: "#6b7280" }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <Tooltip content={<ChartTooltip suffix="/5" />} />
                    <Bar
                      dataKey="avgRating"
                      name="Avg Rating"
                      fill="#4845D2"
                      radius={[8, 8, 0, 0]}
                      maxBarSize={56}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </motion.div>

            {/* Filler Words Breakdown */}
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.35 }}
              className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm"
            >
              <div className="mb-4">
                <h3 className="text-base font-semibold text-gray-900">
                  Most Frequent Filler Words
                </h3>
                <p className="text-xs text-gray-500">
                  Watch these words to sound sharper and more confident
                </p>
              </div>
              {data.topFillers?.length > 0 ? (
                <div className="h-64 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={data.topFillers}
                      layout="vertical"
                      margin={{ left: 16 }}
                    >
                      <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                      <XAxis
                        type="number"
                        allowDecimals={false}
                        tick={{ fontSize: 11, fill: "#6b7280" }}
                        axisLine={false}
                        tickLine={false}
                      />
                      <YAxis
                        type="category"
                        dataKey="word"
                        tick={{ fontSize: 11, fill: "#374151" }}
                        axisLine={false}
                        tickLine={false}
                        width={68}
                      />
                      <Tooltip content={<ChartTooltip suffix="×" />} />
                      <Bar
                        dataKey="count"
                        name="Times Used"
                        fill="#f59e0b"
                        radius={[0, 8, 8, 0]}
                        maxBarSize={24}
                      />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              ) : (
                <div className="flex h-64 flex-col items-center justify-center rounded-xl bg-gray-50 text-center px-4">
                  <p className="text-sm font-semibold text-emerald-700">
                    Clean Speech! Zero filler words detected 🎉
                  </p>
                  <p className="mt-1 text-xs text-gray-500">
                    Keep practicing with your microphone to track filler trends
                    here.
                  </p>
                </div>
              )}
            </motion.div>
          </div>
        </>
      )}
    </div>
  );
}

export default Analytics;
