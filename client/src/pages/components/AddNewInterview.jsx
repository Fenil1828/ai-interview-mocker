import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowRight, LoaderCircle, Lock } from "lucide-react";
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

  const handleCardClick = () => {
    if (billingStatus?.limitReached) {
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
    <div>
      <div
        className={`p-10 border rounded-lg bg-secondary hover:scale-105 hover:shadow-md cursor-pointer transition-all border-dashed ${
          billingStatus?.limitReached ? "border-amber-300" : ""
        }`}
        onClick={handleCardClick}
      >
        <h2 className="text-lg text-center flex items-center justify-center gap-2">
          {billingStatus?.limitReached && (
            <Lock className="h-4 w-4 text-amber-600" />
          )}
          <span>+ Add New</span>
        </h2>
        {billingStatus?.limitReached && (
          <p className="mt-1 text-center text-xs text-amber-700">
            Free limit reached — Upgrade to Pro
          </p>
        )}
      </div>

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
                    Add Details about yout job position/role, Job description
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
