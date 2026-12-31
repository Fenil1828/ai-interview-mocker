import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useUser } from "@clerk/clerk-react";
import { AlertCircle, CheckCircle2, Lock, RefreshCw, Zap } from "lucide-react";
import { toast } from "sonner";
import planData from "@/data/planData";
import PlanItemCard from "./components/PlanItemCard";
import Reveal from "@/components/Reveal";
import { useApi } from "@/lib/api";
import { loadRazorpayScript } from "@/lib/razorpay";

function Upgrade() {
  const [billing, setBilling] = useState("monthly");
  const [status, setStatus] = useState(null);
  const [paying, setPaying] = useState(false);
  const apiRequest = useApi();
  const { user } = useUser();
  const navigate = useNavigate();

  const fetchStatus = async () => {
    try {
      const data = await apiRequest("/api/payments/status");
      setStatus(data);
    } catch (err) {
      console.error("Failed to fetch billing status:", err);
    }
  };

  useEffect(() => {
    fetchStatus();
  }, []);

  const handleRazorpayUpgrade = async () => {
    setPaying(true);
    try {
      const loaded = await loadRazorpayScript();
      if (!loaded) {
        toast.error("Failed to load Razorpay Checkout SDK. Check your internet.");
        setPaying(false);
        return;
      }

      const order = await apiRequest("/api/payments/create-order", {
        method: "POST",
        body: JSON.stringify({ billing }),
      });

      const options = {
        key: order.keyId,
        amount: order.amount,
        currency: order.currency,
        name: "AI Interview Mocker",
        description: `Pro Plan (${billing === "annual" ? "Annual" : "Monthly"}) — Unlimited Mock Interviews`,
        order_id: order.orderId,
        prefill: {
          name: user?.fullName || "",
          email: user?.primaryEmailAddress?.emailAddress || "",
        },
        theme: {
          color: "#4845D2",
        },
        modal: {
          ondismiss: () => {
            setPaying(false);
          },
        },
        handler: async (response) => {
          try {
            const verified = await apiRequest("/api/payments/verify", {
              method: "POST",
              body: JSON.stringify({
                razorpay_order_id: response.razorpay_order_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature,
                billing,
              }),
            });

            if (verified?.isPro) {
              toast.success("Payment successful! Pro plan activated.");
              await fetchStatus();
              setTimeout(() => navigate("/dashboard"), 800);
            } else {
              toast.error("Payment verification failed.");
            }
          } catch (err) {
            toast.error(err.message || "Payment verification failed");
          } finally {
            setPaying(false);
          }
        },
      };

      const rzp = new window.Razorpay(options);
      rzp.on("payment.failed", (resp) => {
        toast.error(
          resp?.error?.description || "Payment failed. Please try again."
        );
        setPaying(false);
      });
      rzp.open();
    } catch (err) {
      console.error("Upgrade error:", err);
      toast.error(err.message || "Could not start Razorpay checkout");
      setPaying(false);
    }
  };

  const isPro = Boolean(status?.isPro);

  return (
    <div className="py-12 px-4 sm:px-6">
      <Reveal className="mx-auto max-w-2xl text-center">
        <span className="inline-flex items-center rounded-full border border-gray-200 bg-gray-50 px-3.5 py-1 text-xs font-medium text-gray-600">
          Simple, transparent pricing · INR
        </span>
        <h2 className="mt-4 text-3xl sm:text-4xl font-bold tracking-tight text-gray-900">
          Invest in Your Next Career Move
        </h2>
        <p className="mt-3 text-sm sm:text-base text-gray-500">
          Start free with 3 mock interviews, then upgrade anytime via Razorpay
          for unlimited interviews and full access.
        </p>

        {/* Usage / Status Pill */}
        {status && (
          <div className="mt-5 inline-flex items-center gap-2 rounded-full border border-gray-200 bg-white px-4 py-1.5 text-xs font-medium shadow-sm">
            {isPro ? (
              <>
                <CheckCircle2 className="h-4 w-4 text-green-600" />
                <span className="text-gray-800">
                  <strong>Pro Plan Active</strong> · Unlimited mock interviews
                </span>
              </>
            ) : (
              <>
                <span className="h-2 w-2 rounded-full bg-primary" />
                <span className="text-gray-700">
                  Free Plan used:{" "}
                  <strong>
                    {status.interviewCount} / {status.freeLimit}
                  </strong>{" "}
                  mock interviews
                </span>
              </>
            )}
          </div>
        )}

        {/* Minimalist Billing Toggle */}
        <div className="mt-6 flex justify-center">
          <div className="inline-flex items-center rounded-full border border-gray-200 bg-gray-50 p-1">
            <button
              type="button"
              onClick={() => setBilling("monthly")}
              className={`rounded-full px-5 py-1.5 text-xs font-semibold transition-all duration-200 ${
                billing === "monthly"
                  ? "bg-white text-gray-900 shadow-sm"
                  : "text-gray-500 hover:text-gray-800"
              }`}
            >
              Monthly
            </button>
            <button
              type="button"
              onClick={() => setBilling("annual")}
              className={`inline-flex items-center gap-1.5 rounded-full px-5 py-1.5 text-xs font-semibold transition-all duration-200 ${
                billing === "annual"
                  ? "bg-white text-gray-900 shadow-sm"
                  : "text-gray-500 hover:text-gray-800"
              }`}
            >
              Annual
              <span className="rounded-full bg-green-100 px-2 py-0.5 text-[10px] font-semibold text-green-700">
                Save 20%
              </span>
            </button>
          </div>
        </div>
      </Reveal>

      {status && !status.razorpayConfigured && !isPro && (
        <div className="mx-auto mt-6 flex max-w-2xl items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-800">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>
            Razorpay test keys are not added yet. Add{" "}
            <code className="font-semibold">RAZORPAY_KEY_ID</code> and{" "}
            <code className="font-semibold">RAZORPAY_KEY_SECRET</code> to{" "}
            <code className="font-semibold">server/.env</code> to activate live
            test-mode checkout.
          </span>
        </div>
      )}

      <div className="mx-auto mt-10 max-w-4xl">
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 md:gap-8">
          {planData.map((plan, index) => (
            <Reveal key={plan.id} delay={index * 110}>
              <PlanItemCard
                plan={plan}
                billing={billing}
                isProUser={isPro}
                isCurrentPlan={plan.isRazorpay ? isPro : !isPro}
                paying={plan.isRazorpay && paying}
                onUpgrade={handleRazorpayUpgrade}
              />
            </Reveal>
          ))}
        </div>
      </div>

      {/* Subtle Trust Strip */}
      <Reveal delay={200}>
        <div className="mx-auto mt-12 flex max-w-3xl flex-wrap items-center justify-center gap-x-10 gap-y-4 border-t border-gray-200 pt-8 text-xs font-medium text-gray-500">
          <div className="flex items-center gap-2">
            <Lock className="h-4 w-4 text-gray-400" />
            <span>Secure checkout via Razorpay</span>
          </div>
          <div className="flex items-center gap-2">
            <RefreshCw className="h-4 w-4 text-gray-400" />
            <span>Cancel or switch anytime</span>
          </div>
          <div className="flex items-center gap-2">
            <Zap className="h-4 w-4 text-gray-400" />
            <span>Instant account activation</span>
          </div>
        </div>
      </Reveal>
    </div>
  );
}

export default Upgrade;
