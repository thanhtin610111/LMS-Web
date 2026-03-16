import React from "react";

export default function QuizDetailSidebar({ questions = [], selected = 0, answers = {}, onSelect }) {
  return (
    <div className="bg-white p-4 rounded shadow w-80">
      <h4 className="font-semibold mb-3 text-center">Bảng câu hỏi</h4>
      <div className="grid grid-cols-4 gap-3">
        {questions.map((q, i) => {
          const answered = !!answers[q._id]; 
          return (
            <button
              key={q._id}
              onClick={() => onSelect(i)}
              className={`p-3 rounded text-sm border transition-all duration-150 flex flex-col items-center
                ${i === selected ? "border-blue-600 bg-blue-50" : "border-gray-200 hover:border-gray-400"}
              `}
            >
              <div className={`text-lg font-bold ${answered ? "text-green-600" : "text-gray-500"}`}>
                {i + 1}
              </div>
              <div className="text-xs text-gray-500">{answered ? "Đã làm" : "Chưa làm"}</div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
