import React from "react";

export default function QuestionSidebar({ questions = [], selected = 0, onSelect }) {
  return (
    <div className="bg-white p-4 rounded shadow">
      <h4 className="font-semibold mb-3">Danh sách câu hỏi</h4>
      <div className="grid grid-cols-4 gap-3">
        {questions.map((q, i) => {
          const answered =
            q?.questionText?.trim() || (q?.options || []).some((o) => o.trim());
          return (
            <button
              key={i}
              onClick={() => onSelect(i)}
              className={`p-3 rounded text-sm border transition-all duration-150 ${
                i === selected
                  ? "border-blue-600 bg-blue-50"
                  : "border-gray-200 hover:border-gray-400"
              } flex flex-col items-center`}
            >
              <div
                className={`text-lg font-bold ${
                  answered ? "text-green-600" : "text-gray-500"
                }`}
              >
                {i + 1}
              </div>
              <div className="text-xs text-gray-500">
                {answered ? "đã nhập" : "trống"}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
