import React from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Check, LoaderCircle, Minus } from "lucide-react";

function PlanItemCard({
  plan,
  billing = "monthly",
  isCurrentPlan = false,
  isProUser = false,
  paying = false,
  onUpgrade,
}) {
  const displayCost = billing === "annual" ? plan.annualCost : plan.cost;
  const isPopular = Boolean(plan.popular);

  return (
    <div
      className={`relative flex h-full flex-col rounded-2xl border bg-white p-8 transition-all duration-300 hover:-translate-y-1.5 ${
        isPopular
          ? "border-primary/60 shadow-xl shadow-primary/10 ring-1 ring-primary/15"
          : "border-gray-200 shadow-sm hover:border-gray-300 hover:shadow-md"
      }`}
    >
      {isPopular && (
        <span className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-primary px-3.5 py-1 text-[11px] font-semibold uppercase tracking-wider text-white shadow-sm">
          {isProUser ? "Active Plan" : "Most Popular"}
        </span>
      )}

      <div>
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-gray-900">{plan.name}</h2>
          {isCurrentPlan ? (
            <span className="rounded-full bg-green-50 px-2.5 py-0.5 text-[11px] font-medium text-green-700 border border-green-200">
              Current Plan
            </span>
          ) : isPopular ? (
            <span className="rounded-full bg-primary/10 px-2.5 py-0.5 text-[11px] font-medium text-primary">
              Best Value
            </span>
          ) : null}
        </div>
        <p className="mt-1.5 text-sm text-gray-500">{plan.tagline}</p>

        <div className="mt-6 flex items-baseline gap-1 border-b border-gray-100 pb-6">
          <span className="text-4xl font-bold tracking-tight text-gray-900">
            ₹{displayCost.toLocaleString("en-IN")}
          </span>
          <span className="text-sm font-medium text-gray-500">/month</span>
          {billing === "annual" && displayCost > 0 && (
            <span className="ml-2 text-xs font-medium text-green-600">
              ₹{(displayCost * 12).toLocaleString("en-IN")}/yr
            </span>
          )}
        </div>
      </div>

      <ul className="mt-6 flex-1 space-y-3.5">
        {plan.offering.map((item, index) => (
          <li key={index} className="flex items-start gap-3 text-sm">
            {item.included ? (
              <span className="mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
                <Check className="h-3.5 w-3.5" strokeWidth={2.5} />
              </span>
            ) : (
              <span className="mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-gray-100 text-gray-400">
                <Minus className="h-3.5 w-3.5" />
              </span>
            )}
            <span
              className={
                item.included ? "font-medium text-gray-800" : "text-gray-400"
              }
            >
              {item.value}
            </span>
          </li>
        ))}
      </ul>

      <div className="mt-8">
        {plan.isRazorpay ? (
          isProUser ? (
            <Link
              to="/dashboard"
              className="flex w-full items-center justify-center gap-2 rounded-xl border border-green-200 bg-green-50 px-6 py-3 text-sm font-semibold text-green-700"
            >
              <Check className="h-4 w-4" />
              Pro Active — Go to Dashboard
            </Link>
          ) : (
            <button
              type="button"
              disabled={paying}
              onClick={onUpgrade}
              className="group flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-6 py-3 text-sm font-semibold text-white shadow-sm transition-all duration-200 hover:bg-primary/90 hover:shadow-md disabled:opacity-60"
            >
              {paying ? (
                <>
                  <LoaderCircle className="h-4 w-4 animate-spin" />
                  Opening Razorpay...
                </>
              ) : (
                <>
                  <span>{plan.ctaLabel || "Upgrade to Pro"}</span>
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                </>
              )}
            </button>
          )
        ) : (
          <Link
            to="/dashboard"
            className="flex w-full items-center justify-center gap-2 rounded-xl border border-gray-300 bg-white px-6 py-3 text-sm font-semibold text-gray-800 transition-colors hover:border-gray-400 hover:bg-gray-50"
          >
            {isCurrentPlan ? "Go to Dashboard" : plan.ctaLabel || "Get Started"}
          </Link>
        )}
      </div>
    </div>
  );
}

export default PlanItemCard;
