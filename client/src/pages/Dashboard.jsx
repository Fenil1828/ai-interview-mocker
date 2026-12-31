import React, { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Crown } from "lucide-react";
import AddNewInterview from "./components/AddNewInterview";
import InterviewList from "./components/InterviewList";
import { useApi } from "@/lib/api";

function Dashboard() {
  const [billingStatus, setBillingStatus] = useState(null);
  const apiRequest = useApi();

  const fetchBillingStatus = useCallback(() => {
    apiRequest("/api/payments/status")
      .then((data) => setBillingStatus(data))
      .catch((err) => console.error("Failed to fetch plan status:", err));
  }, [apiRequest]);

  useEffect(() => {
    fetchBillingStatus();
  }, [fetchBillingStatus]);

  return (
    <div className="p-10">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-bold text-3xl text-primary">Dashboard</h2>
          <h2 className="text-gray-500">
            Create and Start your AI Mockup Interview
          </h2>
        </div>

        {billingStatus && (
          <div
            className={`inline-flex items-center gap-2.5 rounded-full border px-4 py-1.5 text-xs font-medium shadow-sm ${
              billingStatus.isPro
                ? "border-green-200 bg-green-50 text-green-700"
                : billingStatus.limitReached
                ? "border-amber-200 bg-amber-50 text-amber-800"
                : "border-gray-200 bg-white text-gray-700"
            }`}
          >
            {billingStatus.isPro ? (
              <>
                <Crown className="h-3.5 w-3.5" />
                <span>Pro Plan · Unlimited interviews</span>
              </>
            ) : (
              <>
                <span>
                  Free Plan:{" "}
                  <strong>
                    {billingStatus.interviewCount} / {billingStatus.freeLimit}
                  </strong>{" "}
                  used
                </span>
                <Link
                  to="/dashboard/upgrade"
                  className="font-semibold text-primary hover:underline"
                >
                  Upgrade
                </Link>
              </>
            )}
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 my-5 gap-5">
        <AddNewInterview billingStatus={billingStatus} />
      </div>

      {/* Previous Interview List  */}
      <InterviewList onListChanged={fetchBillingStatus} />
    </div>
  );
}

export default Dashboard;
