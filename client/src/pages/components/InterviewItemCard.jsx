import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { LoaderCircle, Trash2, X } from "lucide-react";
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
      <div className="group relative border shadow-sm rounded-lg p-3.5 bg-white transition-all duration-200 hover:border-gray-300 hover:shadow-md">
        <button
          type="button"
          onClick={() => setConfirmOpen(true)}
          title="Delete interview"
          aria-label={`Delete ${interview?.jobPosition}`}
          className="absolute right-2.5 top-2.5 rounded-md p-1 text-gray-400 transition-colors hover:bg-red-50 hover:text-red-600"
        >
          <X className="h-4 w-4" />
        </button>

        <h2 className="pr-7 font-bold text-primary truncate">
          {interview?.jobPosition}
        </h2>
        <h2 className="text-sm text-gray-600">
          {interview?.jobExperience} Years of Experience
        </h2>
        <h2 className="text-xs text-gray-400">
          Created At:{interview.createdAt}
        </h2>
        <div className="flex justify-between mt-3 gap-3">
          <Button
            size="sm"
            variant="outline"
            className="w-full"
            onClick={onFeedbackPress}
          >
            Feedback
          </Button>
          <Button size="sm" className="w-full" onClick={onStart}>
            Start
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
