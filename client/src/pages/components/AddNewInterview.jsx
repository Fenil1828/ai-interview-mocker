import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowRight,
  LoaderCircle,
  Lock,
  Plus,
  Sparkles,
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

function AddNewInterview({ billingStatus }) {
  const [openDailog, setOpenDailog] = useState(false);
  const [openLimitDialog, setOpenLimitDialog] = useState(false);
  const [jobPosition, setJobPosition] = useState("");
  const [jobDesc, setJobDesc] = useState("");
  const [jobExperience, setJobExperience] = useState("");
  const [loading, setLoading] = useState(false);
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
            {limitReached ? "Limit reached" : "AI Powered"}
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
              : "Enter your target role, tech stack, and experience — Kovai generates custom questions in seconds."}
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
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle className="text-2xl">
              Tell us more about your job interviwing
            </DialogTitle>
            <DialogDescription asChild>
              <form onSubmit={onSubmit}>
                <div>
                  <h2>
                    Add Details about your job position/role, Job description
                    and years of experience
                  </h2>

                  <div className="mt-7 my-3">
                    <label>Job Role/Job Position</label>
                    <Input
                      placeholder="Ex. Full Stack Developer"
                      required
                      onChange={(event) => setJobPosition(event.target.value)}
                    />
                  </div>
                  <div className=" my-3">
                    <label>Job Description/ Tech Stack (In Short)</label>
                    <Textarea
                      placeholder="Ex. React, Angular, NodeJs, MySql etc"
                      required
                      onChange={(event) => setJobDesc(event.target.value)}
                    />
                  </div>
                  <div className=" my-3">
                    <label>Years of experience</label>
                    <Input
                      placeholder="Ex.5"
                      type="number"
                      max="100"
                      required
                      onChange={(event) => setJobExperience(event.target.value)}
                    />
                  </div>
                </div>
                <div className="flex gap-5 justify-end">
                  <Button
                    type="button"
                    variant="ghost"
                    onClick={() => setOpenDailog(false)}
                  >
                    Cancel
                  </Button>
                  <Button type="submit" disabled={loading}>
                    {loading ? (
                      <>
                        <LoaderCircle className="animate-spin mr-2" />{" "}
                        Generating from AI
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
