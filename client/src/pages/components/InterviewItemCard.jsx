import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowRight,
  Briefcase,
  Calendar,
  LoaderCircle,
  Trash2,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useApi } from "@/lib/api";

function InterviewItemCard({ interview, onDeleted }) {
  const navigate = useNavigate();
  const apiRequest = useApi();
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const onStart = () => {
    navigate("/dashboard/interview/" + interview?.mockId);
  };

  const onFeedbackPress = () => {
    navigate("/dashboard/interview/" + interview.mockId + "/feedback");
  };

  const handleConfirmDelete = async () => {
    setDeleting(true);
    try {
      await apiRequest(`/api/interviews/${interview.mockId}`, {
        method: "DELETE",
      });
      toast.success("Mock interview deleted from database");
      setConfirmOpen(false);
      onDeleted?.(interview.mockId);
    } catch (err) {
      console.error("Delete interview failed:", err);
      toast.error(err.message || "Failed to delete interview");
    } finally {
      setDeleting(false);
    }
  };

  return (
    <>
      <div className="group relative flex h-full flex-col justify-between rounded-2xl border border-gray-200 bg-white p-5 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-gray-300 hover:shadow-md">
        <button
          type="button"
          onClick={() => setConfirmOpen(true)}
          title="Delete interview"
          aria-label={`Delete ${interview?.jobPosition}`}
          className="absolute right-3.5 top-3.5 rounded-lg p-1.5 text-gray-400 transition-colors hover:bg-red-50 hover:text-red-600"
        >
          <X className="h-4 w-4" />
        </button>

        <div>
          <h2 className="pr-8 text-base font-semibold tracking-tight text-gray-900 truncate">
            {interview?.jobPosition}
          </h2>
          {interview?.jobDesc && (
            <p className="mt-1 text-xs text-gray-500 line-clamp-1">
              {interview.jobDesc}
            </p>
          )}

          <div className="mt-3 flex flex-wrap items-center gap-2 text-[11px] text-gray-500">
            <span className="inline-flex items-center gap-1 rounded-full bg-gray-100 px-2.5 py-0.5 font-medium text-gray-700">
              <Briefcase className="h-3 w-3" />
              {interview?.jobExperience} yrs exp
            </span>
            <span className="inline-flex items-center gap-1">
              <Calendar className="h-3 w-3 text-gray-400" />
              {interview?.createdAt}
            </span>
          </div>
        </div>

        <div className="mt-5 flex gap-2.5 border-t border-gray-100 pt-3.5">
          <Button
            size="sm"
            variant="outline"
            className="w-full rounded-xl text-xs font-medium"
            onClick={onFeedbackPress}
          >
            Feedback
          </Button>
          <Button
            size="sm"
            className="group/btn w-full rounded-xl text-xs font-medium"
            onClick={onStart}
          >
            Start
            <ArrowRight className="ml-1.5 h-3.5 w-3.5 transition-transform group-hover/btn:translate-x-0.5" />
          </Button>
        </div>
      </div>

      {/* Delete Confirmation Popup */}
      <Dialog open={confirmOpen} onOpenChange={setConfirmOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-red-50 text-red-600">
              <Trash2 className="h-5 w-5" />
            </div>
            <DialogTitle className="text-center text-lg">
              Delete Mock Interview?
            </DialogTitle>
            <DialogDescription className="pt-1 text-center text-sm text-gray-600">
              This will permanently remove{" "}
              <strong className="text-gray-900">
                {interview?.jobPosition}
              </strong>{" "}
              and all of its saved answers and AI feedback from the database.
            </DialogDescription>
          </DialogHeader>
          <div className="mt-4 flex flex-col gap-2.5 sm:flex-row sm:justify-end">
            <Button
              type="button"
              variant="outline"
              disabled={deleting}
              onClick={() => setConfirmOpen(false)}
            >
              Cancel
            </Button>
            <Button
              type="button"
              variant="destructive"
              disabled={deleting}
              onClick={handleConfirmDelete}
            >
              {deleting ? (
                <>
                  <LoaderCircle className="mr-2 h-4 w-4 animate-spin" />
                  Deleting...
                </>
              ) : (
                <>
                  <Trash2 className="mr-2 h-4 w-4" />
                  Delete
                </>
              )}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}

export default InterviewItemCard;
