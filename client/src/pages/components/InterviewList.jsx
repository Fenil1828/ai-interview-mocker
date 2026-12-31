import React, { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { FolderOpen, Search } from "lucide-react";
import InterviewItemCard from "./InterviewItemCard";

function InterviewList({ interviewList = [], loaded = false, onDeleted }) {
  const [query, setQuery] = useState("");

  const filteredList = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return interviewList;
    return interviewList.filter(
      (item) =>
        item.jobPosition?.toLowerCase().includes(q) ||
        item.jobDesc?.toLowerCase().includes(q)
    );
  }, [interviewList, query]);

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2.5">
          <h2 className="text-lg font-semibold tracking-tight text-gray-900">
            Previous Mock Interviews
          </h2>
          {loaded && (
            <span className="rounded-full bg-gray-100 px-2.5 py-0.5 text-xs font-medium text-gray-600">
              {interviewList.length}
            </span>
          )}
        </div>

        {interviewList.length > 0 && (
          <div className="relative w-full sm:w-64">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search role or tech stack..."
              className="w-full rounded-xl border border-gray-200 bg-white py-2 pl-9 pr-3 text-xs text-gray-800 shadow-sm placeholder:text-gray-400 focus:border-primary focus:outline-none"
            />
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
        {!loaded ? (
          [1, 2, 3].map((item) => (
            <div
              key={item}
              className="h-[156px] w-full animate-pulse rounded-2xl border border-gray-200 bg-white"
            />
          ))
        ) : filteredList.length > 0 ? (
          filteredList.map((interview, index) => (
            <motion.div
              key={interview.mockId || index}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: 0.35,
                delay: Math.min(index * 0.05, 0.25),
                ease: [0.22, 1, 0.36, 1],
              }}
            >
              <InterviewItemCard
                interview={interview}
                onDeleted={onDeleted}
              />
            </motion.div>
          ))
        ) : (
          <div className="col-span-full flex flex-col items-center justify-center rounded-2xl border border-dashed border-gray-300 bg-white py-12 px-4 text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-gray-100 text-gray-400">
              <FolderOpen className="h-6 w-6" />
            </div>
            <h3 className="mt-3 text-sm font-semibold text-gray-900">
              {query.trim()
                ? "No matching interviews found"
                : "No mock interviews yet"}
            </h3>
            <p className="mt-1 text-xs text-gray-500">
              {query.trim()
                ? "Try a different role or tech stack keyword."
                : "Click 'Start a New Mock Interview' above to generate your first round."}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

export default InterviewList;
