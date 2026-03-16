import React from "react";

export default function QuestionEditor({ question = {}, index = 0, onChange }) {
  // Chuẩn hóa question mặc định
  const q = {
    questionText: "",
    options: ["", "", "", ""],
    correctAnswers: [],
    explanation: "",
    points: 0,
    ...question,
  };

  // Cập nhật field bất kỳ
  const setField = (patch) => onChange({ ...q, ...patch });

  // Cập nhật nội dung option
  const setOption = (i, text) => {
    const options = [...q.options];
    options[i] = text;
    setField({ options });
  };

  // Thêm option
  const addOption = () => {
    const options = [...q.options, ""];
    setField({ options });
  };

  // Xóa option
  const removeOption = (i) => {
    if (q.options.length <= 2) return; 
    const options = [...q.options];
    options.splice(i, 1);

    // Nếu đáp án đúng là option bị xóa -> reset
    let correctAnswers = q.correctAnswers || [];
    if (correctAnswers[0] === String(i)) correctAnswers = [];
    else if (Number(correctAnswers[0]) > i) correctAnswers = [String(Number(correctAnswers[0]) - 1)];


    setField({ options, correctAnswers });
  };

  // Toggle đáp án đúng (chỉ 1 đáp án)
  const toggleCorrect = (i) => {
    const current = q.correctAnswers?.[0]; // string
    setField({ correctAnswers: current === String(i) ? [] : [String(i)] });
  };
  return (
    <div className="mb-6">
      <h3 className="text-lg font-semibold mb-3">Câu {index + 1}</h3>

      {/* Nội dung câu hỏi */}
      <label className="block text-sm font-medium text-gray-700">Nội dung câu hỏi</label>
      <textarea
        value={q.questionText}
        onChange={(e) => setField({ questionText: e.target.value })}
        rows="3"
        className="w-full border p-2 rounded mb-3"
        placeholder="Nhập câu hỏi..."
      />

      {/* Các lựa chọn */}
      <div className="mb-3">
        <label className="block text-sm font-medium text-gray-700 mb-1">Các lựa chọn</label>
        <div className="space-y-2">
          {q.options.map((opt, i) => (
            <div key={i} className="flex items-center gap-2">
              <div className="w-6 text-sm font-semibold">{String.fromCharCode(65 + i)}.</div>
              <input
                value={opt}
                onChange={(e) => setOption(i, e.target.value)}
                className="flex-1 border p-2 rounded"
                placeholder={`Lựa chọn ${String.fromCharCode(65 + i)}`}
              />
              <label className="flex items-center gap-1 text-sm">
                <input
                  type="checkbox"
                  checked={q.correctAnswers?.[0] === String(i)}
                  onChange={() => toggleCorrect(i)}
                />
                <span className="text-xs ml-1">Đúng</span>
              </label>
              <button
                onClick={() => removeOption(i)}
                className="text-red-500 px-2"
                disabled={q.options.length <= 2}
                title="Xóa lựa chọn"
              >
                ✖
              </button>
            </div>
          ))}
        </div>
        <div className="mt-2">
          <button onClick={addOption} className="px-3 py-1 bg-gray-200 rounded text-sm">
            + Thêm lựa chọn
          </button>
        </div>
      </div>

      <div className="mb-3">
        <label className="block text-sm font-medium text-gray-700">Giải thích </label>
        <input
          value={q.explanation}
          onChange={(e) => setField({ explanation: e.target.value })}
          className="w-full border p-2 rounded"
          placeholder="Giải thích đáp án..."
        />
      </div>
    </div>
  );
}
