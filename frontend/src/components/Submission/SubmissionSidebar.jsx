import React from "react";

export default function SubmissionSidebar({ questions = [], submissionAnswers = {}, selected = 0, onSelect }) {
  return (
    <div className="bg-white p-4 rounded shadow w-80">
      <h4 className="font-semibold mb-3 text-center">Bảng câu hỏi</h4>
      <div className="grid grid-cols-4 gap-3">
        {questions.map((q, i) => {
          const status = submissionAnswers[q._id]; // "correct" | "wrong" | undefined
          let borderClass = "border-gray-200 hover:border-gray-400";
          let bgClass = "bg-white";
          let textColor = "text-gray-500";
          let subText = "";

          if (i === selected) {
            borderClass = "border-blue-600";
            bgClass = "bg-blue-50";
          }

          if (status === "correct") {
            bgClass = "bg-green-50";
            textColor = "text-green-600";
            subText = "Đúng";
          } else if (status === "wrong") {
            bgClass = "bg-red-50";
            textColor = "text-red-600";
            subText = "Sai";
          }

          return (
            <button
              key={q._id}
              onClick={() => onSelect(i)}
              className={`p-3 rounded text-sm border ${borderClass} transition-all duration-150 flex flex-col items-center ${bgClass}`}
            >
              <div className={`text-lg font-bold ${textColor}`}>{i + 1}</div>
              <div className="text-xs">{subText}</div>
            </button>
          );
        })}
      </div>

      
    </div>
  );
}
