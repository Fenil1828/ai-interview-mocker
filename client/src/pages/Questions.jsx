import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ChevronsUpDown } from "lucide-react";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { Button } from "@/components/ui/button";
import { useApi } from "@/lib/api";

function Questions() {
  const [interviews, setInterviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const apiRequest = useApi();
  const navigate = useNavigate();

  useEffect(() => {
    apiRequest("/api/interviews")
      .then((data) => {
        setInterviews(Array.isArray(data) ? data : []);
      })
      .catch((err) => {
        console.error("Failed to fetch questions:", err);
      })
      .finally(() => setLoading(false));
  }, []);

  const parseQuestions = (raw) => {
    try {
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  };

  return (
    <div className="p-10">
      <h2 className="font-bold text-3xl text-primary">Practice Questions</h2>
      <h2 className="text-gray-500">
        Review all questions and sample answers generated from your mock
        interviews
      </h2>

      {loading ? (
        <div className="mt-6 space-y-4">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="h-14 w-full animate-pulse rounded-lg bg-gray-200"
            />
          ))}
        </div>
      ) : interviews.length === 0 ? (
        <div className="mt-8 rounded-lg border border-dashed p-10 text-center">
          <h3 className="text-lg font-medium text-gray-700">
            No questions generated yet
          </h3>
          <p className="mt-1 text-sm text-gray-500">
            Create a mock interview from the Dashboard to build your question
            bank.
          </p>
          <Button className="mt-5" onClick={() => navigate("/dashboard")}>
            Go to Dashboard
          </Button>
        </div>
      ) : (
        <div className="mt-6 space-y-8">
          {interviews.map((interview) => {
            const questions = parseQuestions(interview.jsonMockResp);
            return (
              <div
                key={interview.mockId}
                className="rounded-xl border p-5 shadow-sm"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                  <div>
                    <h3 className="text-xl font-bold text-primary">
                      {interview.jobPosition}
                    </h3>
                    <p className="text-sm text-gray-500">
                      {interview.jobExperience} Years Experience • Created{" "}
                      {interview.createdAt}
                    </p>
                  </div>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() =>
                      navigate(`/dashboard/interview/${interview.mockId}`)
                    }
                  >
                    Retake Interview
                  </Button>
                </div>

                {questions.map((q, idx) => (
                  <Collapsible key={idx} className="mt-3">
                    <CollapsibleTrigger className="flex w-full items-center justify-between gap-5 rounded-lg bg-secondary p-3 text-left text-sm font-medium">
                      <span>
                        Q{idx + 1}. {q.question}
                      </span>
                      <ChevronsUpDown className="h-4 w-4 shrink-0" />
                    </CollapsibleTrigger>
                    <CollapsibleContent>
                      <div className="mt-2 rounded-lg border bg-green-50 p-3 text-sm text-green-900">
                        <strong>Sample Answer: </strong>
                        {q.answer}
                      </div>
                    </CollapsibleContent>
                  </Collapsible>
                ))}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default Questions;
