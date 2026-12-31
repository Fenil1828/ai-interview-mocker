import React, { useEffect, useState } from "react";
import { useUser } from "@clerk/clerk-react";
import { useApi } from "@/lib/api";
import InterviewItemCard from "./InterviewItemCard";

function InterviewList({ onListChanged }) {
  const { user } = useUser();
  const apiRequest = useApi();
  const [interviewList, setInterviewList] = useState([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    user && GetInterviewList();
  }, [user]);

  const GetInterviewList = async () => {
    try {
      const result = await apiRequest("/api/interviews");
      setInterviewList(result);
    } catch (err) {
      console.error("Failed to fetch interviews:", err);
    } finally {
      setLoaded(true);
    }
  };

  const handleDeleted = (mockId) => {
    setInterviewList((prev) => prev.filter((item) => item.mockId !== mockId));
    onListChanged?.();
  };

  return (
    <div>
      <h2 className="font-medium text-xl">Previous Mock Interview</h2>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 my-3">
        {interviewList?.length > 0 ? (
          interviewList.map((interview, index) => (
            <InterviewItemCard
              interview={interview}
              key={interview.mockId || index}
              onDeleted={handleDeleted}
            />
          ))
        ) : loaded ? (
          <p className="text-sm text-gray-500">
            No mock interviews yet. Click &quot;+ Add New&quot; to create your
            first one.
          </p>
        ) : (
          [1, 2, 3, 4].map((item, index) => (
            <div
              key={index}
              className="h-[100px] w-full bg-gray-200 animate-pulse rounded-lg "
            ></div>
          ))
        )}
      </div>
    </div>
  );
}

export default InterviewList;
