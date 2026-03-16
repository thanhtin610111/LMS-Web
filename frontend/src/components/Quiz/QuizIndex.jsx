import React, { useEffect, useState } from "react";
import { useParams,useNavigate } from "react-router-dom";

import ManualQuizBuilder from "./ManualQuizBuilder";
import AIQuizBuilder from "./AIQuizBuilder";

export default function QuizIndex() {

  const { id, moduleId, quizzesId  } = useParams();
  const [mode, setMode] = useState("manual"); 
   const navigate = useNavigate();
  useEffect(() => {
  }, []);

  return (
    <div className="max-w-6xl mx-auto p-6">
      <div className="flex items-center justify-between mb-6">
        <button
        onClick={() => navigate(`/teacher/course/${id}/module/`)}
        className="mb-4 text-blue-600 hover:text-blue-800 font-semibold"
      >
        ← Quay lại module
      </button>

        <div className="flex gap-2">
          <button
            onClick={() => setMode("manual")}
            className={`px-3 py-2 rounded-lg ${mode === "manual" ? "bg-blue-600 text-white" : "bg-gray-100"}`}
          >
            Tạo thủ công
          </button>
          <button
            onClick={() => setMode("ai")}
            className={`px-3 py-2 rounded-lg ${mode === "ai" ? "bg-blue-600 text-white" : "bg-gray-100"}`}
          >
            Tạo bằng AI
          </button>
        </div>
      </div>

      <div>
        {mode === "manual" ? (
          <ManualQuizBuilder moduleId={moduleId} quizId={quizzesId} />
        ) : (
          <AIQuizBuilder moduleId={moduleId} quizId={quizzesId} />
        )}
      </div>
    </div>
  );
}
