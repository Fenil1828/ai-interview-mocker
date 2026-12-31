import React, { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { Lightbulb, WebcamIcon } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { useApi } from "@/lib/api";
import { getCameraErrorMessage } from "@/lib/camera";
import CameraView from "@/components/CameraView";

function Interview() {
  const { interviewId } = useParams();
  const [interviewData, setInterviewData] = useState();
  const [webCamEnabled, setWebCamEnabled] = useState(false);
  const [camError, setCamError] = useState("");
  const apiRequest = useApi();

  useEffect(() => {
    GetInterviewDetails();
  }, [interviewId]);

  const GetInterviewDetails = async () => {
    try {
      const result = await apiRequest(`/api/interviews/${interviewId}`);
      setInterviewData(result);
    } catch (err) {
      console.error("Failed to fetch interview details:", err);
    }
  };

  const handleEnableCamera = () => {
    setCamError("");
    if (!window.isSecureContext || !navigator.mediaDevices?.getUserMedia) {
      const msg = getCameraErrorMessage();
      setCamError(msg);
      toast.error(msg);
      return;
    }
    setWebCamEnabled(true);
  };

  return (
    <div className="my-10 ">
      <h2 className="font-bold text-2xl">Let&apos;s Get Started</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
        <div className="flex flex-col my-5 gap-5 ">
          <div className="flex flex-col p-5 rounded-lg border gap-5">
            <h2 className="text-lg">
              <strong>Job Role/Job Position:</strong>
              {interviewData?.jobPosition}{" "}
            </h2>
            <h2 className="text-lg">
              <strong>Job Description/Tech Stack:</strong>
              {interviewData?.jobDesc}{" "}
            </h2>
            <h2 className="text-lg">
              <strong>Years of Experience:</strong>
              {interviewData?.jobExperience}{" "}
            </h2>
          </div>
          <div className="p-5 border rounded-lg border-yellow-300 bg-yellow-100">
            <h2 className="flex gap-2 items-center text-yellow-500">
              <Lightbulb />
              <strong>Information</strong>
            </h2>
            <h2 className="mt-3 text-yellow-500">
              {import.meta.env.VITE_INFORMATION}
            </h2>
          </div>
        </div>
        <div>
          {webCamEnabled ? (
            <div className="my-7 flex justify-center">
              <CameraView
                onReady={() => setCamError("")}
                onError={(_err, msg) => setCamError(msg)}
                className="rounded-lg border"
                style={{
                  height: 300,
                  width: 300,
                  objectFit: "cover",
                }}
              />
            </div>
          ) : (
            <>
              <WebcamIcon className="h-72 w-full my-7 p-20 bg-secondary rounded-lg border" />
              {camError && (
                <p className="mb-3 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                  {camError}
                </p>
              )}
              <Button
                variant="ghost"
                className="w-full"
                onClick={handleEnableCamera}
              >
                Enable Web Cam and Microphone
              </Button>
            </>
          )}
        </div>
      </div>
      <div className="flex justify-end items-end">
        <Link to={"/dashboard/interview/" + interviewId + "/start"}>
          <Button>Start Interview</Button>
        </Link>
      </div>
    </div>
  );
}

export default Interview;
