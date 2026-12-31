import React, { useEffect, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { LoaderCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useApi } from "@/lib/api";
import QuestionsSection from "./components/QuestionsSection";
import RecordAnswerSection from "./components/RecordAnswerSection";

function StartInterview() {
  const { interviewId } = useParams();
  const [interviewData, setInterviewData] = useState();
  const [mockInterviewQuestion, setMockInterviewQuestion] = useState();
  const [activeQuestionIndex, setActiveQuestionIndex] = useState(0);
  const [isSaving, setIsSaving] = useState(false);
  const saveAnswerRef = useRef(null);
  const navigate = useNavigate();
  const apiRequest = useApi();

  useEffect(() => {
    GetInterviewDetails();
  }, [interviewId]);

  const GetInterviewDetails = async () => {
    try {
      const result = await apiRequest(`/api/interviews/${interviewId}`);
      const jsonMockResp = JSON.parse(result.jsonMockResp);
      setMockInterviewQuestion(jsonMockResp);
      setInterviewData(result);
    } catch (err) {
      console.error("Failed to fetch interview:", err);
    }
  };

  const handleNavigateQuestion = async (nextIndex) => {
    if (nextIndex === activeQuestionIndex) return;
    if (saveAnswerRef.current) {
      await saveAnswerRef.current();
    }
    setActiveQuestionIndex(nextIndex);
  };

  const handleEndInterview = async () => {
    if (saveAnswerRef.current) {
      await saveAnswerRef.current();
    }
    navigate("/dashboard/interview/" + interviewId + "/feedback");
  };

  return (
    <div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
        {/* Questions + Round Info + Animated Timer */}
        <QuestionsSection
          mockInterviewQuestion={mockInterviewQuestion}
          activeQuestionIndex={activeQuestionIndex}
          onSelectQuestion={handleNavigateQuestion}
          interviewData={interviewData}
        />

        {/* Video / Audio Recording + Live Speech Analytics */}
        <RecordAnswerSection
          mockInterviewQuestion={mockInterviewQuestion}
          activeQuestionIndex={activeQuestionIndex}
          interviewData={interviewData}
          saveRef={saveAnswerRef}
          onSavingChange={setIsSaving}
        />
      </div>
      <div className="flex justify-end gap-4 pb-10">
        {activeQuestionIndex > 0 && (
          <Button
            variant="outline"
            disabled={isSaving}
            onClick={() => handleNavigateQuestion(activeQuestionIndex - 1)}
          >
            Previous Question
          </Button>
        )}
        {activeQuestionIndex != mockInterviewQuestion?.length - 1 && (
          <Button
            disabled={isSaving}
            onClick={() => handleNavigateQuestion(activeQuestionIndex + 1)}
          >
            {isSaving ? (
              <>
                <LoaderCircle className="mr-2 h-4 w-4 animate-spin" />
                Saving...
              </>
            ) : (
              "Next Question"
            )}
          </Button>
        )}
        {activeQuestionIndex == mockInterviewQuestion?.length - 1 && (
          <Button disabled={isSaving} onClick={handleEndInterview}>
            {isSaving ? (
              <>
                <LoaderCircle className="mr-2 h-4 w-4 animate-spin" />
                Saving &amp; Finishing...
              </>
            ) : (
              "End Interview"
            )}
          </Button>
        )}
      </div>
    </div>
  );
}

export default StartInterview;
