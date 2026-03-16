import React, { useEffect, useState } from "react";
import axios from "axios";
import { useParams } from "react-router-dom";
import QuestionEditor from "./QuestionEditor";
import QuestionSidebar from "./QuestionSidebar";

const emptyQuestion = () => ({
  questionText: "",
  options: ["", "", "", ""],
  correctAnswers: [],
  explanation: "",
  points: 0,
});

export default function ManualQuizBuilder() {
  const { moduleId, quizzesId } = useParams();
  const [title, setTitle] = useState("");
  const [questions, setQuestions] = useState([]);
  const [selected, setSelected] = useState(0);
  const [numQ, setNumQ] = useState(""); // ✅ bắt đầu rỗng
  const [loading, setLoading] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [timeLimit, setTimeLimit] = useState(10);

  useEffect(() => {
    if (quizzesId) {
      setIsEditing(true);
      axios
        .get(`http://localhost:5002/api/quizzes/${quizzesId}`)
        .then((res) => {
          const q = res.data;
          setTitle(q.title || "");
          setQuestions(q.questions?.length ? q.questions : []);
          if (q.timeLimit) setTimeLimit(q.timeLimit);
          setNumQ(q.questions?.length || ""); // ✅ hiển thị lại số câu đã có
        })
        .catch((err) => console.error("❌ Lỗi tải quiz:", err));
    }
  }, [quizzesId]);

  const getCurrentUserId = () => {
    try {
      const u = JSON.parse(localStorage.getItem("user"));
      return u?._id || u?.id || null;
    } catch {
      return null;
    }
  };

  const buildQuestions = () => {
    const n = Math.max(1, Number(numQ) || 0);
    if (!n) return alert("Vui lòng nhập số câu hợp lệ!");

    const newQs = Array.from({ length: n }, (_, i) =>
      questions[i] ? questions[i] : emptyQuestion()
    );

    setQuestions(newQs);
    setSelected(0);
  };

  const updateQuestion = (index, newQ) => {
    setQuestions((prev) => prev.map((q, i) => (i === index ? newQ : q)));
  };

  const addQuestion = () => {
    setQuestions((prev) => [...prev, emptyQuestion()]);
    setSelected(questions.length);
    setNumQ((prev) => (Number(prev) || 0) + 1);
  };

  const removeQuestion = (index) => {
    if (!window.confirm("Bạn có chắc muốn xóa câu hỏi này?")) return;
    const updated = questions.filter((_, i) => i !== index);
    setQuestions(updated);
    setNumQ(updated.length);
    setSelected((s) => Math.max(0, s - (index <= s ? 1 : 0)));
  };

  // 🔹 Tính điểm tự động
  const assignPoints = (qs) => {
    const totalCorrect = qs.reduce((sum, q) => sum + (q.correctAnswers?.length || 0), 0);
    if (totalCorrect === 0) return qs.map((q) => ({ ...q, points: 0 }));
    return qs.map((q) => ({
      ...q,
      points: ((q.correctAnswers?.length || 0) / totalCorrect) * 10,
    }));
  };

  const saveQuiz = async () => {
    if (!title.trim()) return alert("Nhập tiêu đề quiz!");
    if (questions.length === 0) return alert("Quiz phải có ít nhất 1 câu hỏi!");

    setLoading(true);
    try {
      const createdBy = getCurrentUserId() || "64f3c9b5f1d2a3b456789012";
      const payload = {
        module: moduleId,
        title: title.trim(),
        createdBy,
        type: "manual",
        timeLimit,
        questions: assignPoints(questions).map((q) => ({
          questionText: q.questionText,
          options: q.options,
          correctAnswers: q.correctAnswers,
          explanation: q.explanation,
          points: q.points,
        })),
      };

      if (isEditing) {
        await axios.put(`http://localhost:5002/api/quizzes/${quizzesId}`, payload);
        alert("✅ Đã cập nhật quiz!");
      } else {
        await axios.post("http://localhost:5002/api/quizzes", payload);
        alert("✅ Đã tạo quiz mới!");
      }
    } catch (err) {
      console.error("❌ Lỗi khi lưu quiz:", err);
      alert("Lỗi khi lưu quiz.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="grid grid-cols-12 gap-6">
      {/* Left: Editor */}
      <div className="col-span-8 bg-white p-5 rounded-lg shadow">
        {/* Tiêu đề */}
        <div className="mb-4">
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Tiêu đề quiz
          </label>
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full border p-2 rounded"
            placeholder="Nhập tiêu đề quiz..."
          />
        </div>

        {/* Nhập số câu */}
        <div className="flex flex-wrap gap-3 mb-4 items-center">
          <div className="flex items-center gap-2">
            <label className="text-sm text-gray-700">Số câu hỏi:</label>
            <input
              type="number"
              min="1"
              value={numQ}
              onChange={(e) => setNumQ(e.target.value)}
              className="w-24 border p-2 rounded"
              placeholder="VD: 5"
            />
            <button
              onClick={buildQuestions}
              className="px-3 py-2 bg-green-600 text-white rounded"
            >
              Tạo số câu
            </button>
          </div>

          <button onClick={addQuestion} className="px-3 py-2 bg-blue-600 text-white rounded">
            + Thêm câu
          </button>

          <button
            onClick={() => questions[selected] && removeQuestion(selected)}
            className="px-3 py-2 bg-red-500 text-white rounded"
          >
            Xóa câu đang chỉnh
          </button>

          
        </div>
        <div className="flex items-center gap-2 mr-auto ">
          <div className="flex items-center gap-2 ">
            <label className="text-sm text-gray-700">Thời gian (phút):</label>
            <input
              type="number"
              min="1"
              value={timeLimit}
              onChange={(e) => setTimeLimit(Number(e.target.value))}
              className="w-20 border p-2 rounded"
            />
          </div>

          <div className="ml-4 text-sm text-gray-600">
            Tổng câu: <strong>{questions.length}</strong>
          </div>
        </div>
        
        {/* Question editor */}
        {questions.length === 0 ? (
          <div className="text-gray-500 italic">
            Chưa có câu hỏi. Nhập số lượng và nhấn <strong>"Tạo số câu"</strong>.
          </div>
        ) : (
          <QuestionEditor
            question={questions[selected]}
            index={selected}
            onChange={(q) => updateQuestion(selected, q)}
          />
        )}

        {/* Save */}
        <div className="mt-4 flex gap-3">
          <button
            onClick={saveQuiz}
            disabled={loading}
            className={`px-4 py-2 rounded ${
              loading ? "bg-gray-400" : "bg-blue-600 text-white"
            }`}
          >
            {loading ? "Đang lưu..." : isEditing ? "Cập nhật Quiz" : "Lưu Quiz"}
          </button>
        </div>
      </div>

      {/* Right: Sidebar */}
      <div className="col-span-4">
        <QuestionSidebar
          questions={questions}
          selected={selected}
          onSelect={(i) => setSelected(i)}
        />
      </div>
    </div>
  );
}
