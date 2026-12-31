import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { ChevronsUpDown } from "lucide-react";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { Button } from "@/components/ui/button";
import { useApi } from "@/lib/api";

function Feedback() {
  const { interviewId } = useParams();
  const [feedbackList, setFeedbackList] = useState([]);
  const [questions, setQuestions] = useState([]);
  const [interviewTitle, setInterviewTitle] = useState("");
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const apiRequest = useApi();

  useEffect(() => {
    GetFeedback();
  }, [interviewId]);

  const GetFeedback = async () => {
    setLoading(true);
    try {
      const [answersResult, interviewResult] = await Promise.all([
        apiRequest(`/api/answers/${interviewId}`).catch(() => []),
        apiRequest(`/api/interviews/${interviewId}`).catch(() => null),
      ]);

      setFeedbackList(Array.isArray(answersResult) ? answersResult : []);
      if (interviewResult) {
        setInterviewTitle(interviewResult.jobPosition || "");
        try {
          const parsed = JSON.parse(interviewResult.jsonMockResp);
          setQuestions(Array.isArray(parsed) ? parsed : []);
        } catch {
          setQuestions([]);
        }
      }
    } catch (err) {
      console.error("Failed to fetch feedback:", err);
      setFeedbackList([]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-10">
      {loading ? (
        <div className="space-y-4">
          <div className="h-8 w-64 animate-pulse rounded bg-gray-200" />
          <div className="h-14 w-full animate-pulse rounded bg-gray-200" />
          <div className="h-14 w-full animate-pulse rounded bg-gray-200" />
        </div>
      ) : feedbackList?.length == 0 ? (
        <div className="mb-6">
          <h2 className="font-bold text-2xl text-gray-800">
            No Saved Answers Yet{interviewTitle ? ` for ${interviewTitle}` : ""}
          </h2>
          <p className="mt-2 text-sm text-gray-500">
            Click <strong>Answer Questions Now</strong>, record or type your
            answer, and click <strong>Save Answer</strong> (or{" "}
            <strong>Next Question / End Interview</strong> — it saves
            automatically now!) to get AI ratings and feedback.
          </p>

          {questions.length > 0 && (
            <div className="mt-6">
              <h3 className="text-sm font-semibold text-gray-700">
                Generated Questions &amp; Sample Answers ({questions.length})
              </h3>
              {questions.map((item, index) => (
                <Collapsible key={index} className="mt-4">
                  <CollapsibleTrigger className="flex w-full items-center justify-between gap-7 rounded-lg bg-secondary p-3 text-left text-sm">
                    <span>
                      Q{index + 1}. {item.question}
                    </span>
                    <ChevronsUpDown className="h-5 w-5 shrink-0" />
                  </CollapsibleTrigger>
                  <CollapsibleContent>
                    <div className="mt-2 flex flex-col gap-2">
                      <h2 className="rounded-lg border bg-yellow-50 p-2 text-xs text-yellow-800">
                        Not answered yet — answer this question in the interview
                        to receive your AI rating and feedback.
                      </h2>
                      <h2 className="rounded-lg border bg-green-50 p-2 text-sm text-green-900">
                        <strong>Sample Answer: </strong>
                        {item.answer}
                      </h2>
                    </div>
                  </CollapsibleContent>
                </Collapsible>
              ))}
            </div>
          )}
        </div>
      ) : (
        <>
          <h2 className="text-3xl font-bold text-green-500">Congratulation!</h2>
          <h2 className="font-bold text-2xl">Here is your interview feedback</h2>

          <h2 className="text-sm text-gray-500">
            Find below interview question with correct answer, Your answer and
            feedback for improvement
          </h2>
          {feedbackList &&
            feedbackList.map((item, index) => (
              <Collapsible key={index} className="mt-7">
                <CollapsibleTrigger
                  className="p-2
             bg-secondary rounded-lg flex justify-between
            my-2 text-left gap-7 w-full"
                >
                  {item.question} <ChevronsUpDown className="h-5 w-5" />
                </CollapsibleTrigger>
                <CollapsibleContent>
                  <div className="flex flex-col gap-2">
                    <h2 className="text-red-500 p-2 border rounded-lg">
                      <strong>Rating:</strong>
                      {item.rating}
                    </h2>
                    <h2 className="p-2 border rounded-lg bg-red-50 text-sm text-red-900">
                      <strong>Your Answer: </strong>
                      {item.userAns}
                    </h2>
                    <h2 className="p-2 border rounded-lg bg-green-50 text-sm text-green-900">
                      <strong>Correct Answer: </strong>
                      {item.correctAns}
                    </h2>
                    <h2 className="p-2 border rounded-lg bg-blue-50 text-sm text-primary">
                      <strong>Feedback: </strong>
                      {item.feedback}
                    </h2>
                  </div>
                </CollapsibleContent>
              </Collapsible>
            ))}
        </>
      )}

      <div className="mt-6 flex gap-3">
        {feedbackList?.length == 0 && !loading && (
          <Button
            variant="outline"
            onClick={() => navigate(`/dashboard/interview/${interviewId}/start`)}
          >
            Answer Questions Now
          </Button>
        )}
        <Button onClick={() => navigate("/dashboard", { replace: true })}>
          Go Home
        </Button>
      </div>
    </div>
  );
}

export default Feedback;
