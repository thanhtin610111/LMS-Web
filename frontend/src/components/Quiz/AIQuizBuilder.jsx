import React, { useState, useEffect } from "react";
import axios from "axios";
import QuestionEditor from "./QuestionEditor";
import QuestionSidebar from "./QuestionSidebar";

const AIQuizBuilder = ({ quizId, moduleId }) => {
  const [text, setText] = useState("");
  const [file, setFile] = useState(null);
  const [numQuestions, setNumQuestions] = useState(5);
  const [loading, setLoading] = useState(false);
  const [quizQuestions, setQuizQuestions] = useState([]);
  const [selected, setSelected] = useState(0);
  const [title, setTitle] = useState("");
  const [lessons, setLessons] = useState([]);
  const [selectedSource, setSelectedSource] = useState("");
  const [selectedLesson, setSelectedLesson] = useState(null);
  const [isEditing, setIsEditing] = useState(false);

  // Load lessons
  useEffect(() => {
    if (!moduleId) return;
    axios
      .get(`http://localhost:5002/api/lessons/module/${moduleId}`)
      .then((res) => setLessons(res.data))
      .catch((err) => console.error("❌ Lỗi khi lấy lesson:", err));
  }, [moduleId]);

  // Load quiz nếu quizId có
  useEffect(() => {
    if (!quizId) return;
    setIsEditing(true);
    axios
      .get(`http://localhost:5002/api/quizzes/${quizId}`)
      .then((res) => {
        const q = res.data;
        setTitle(q.title || `Quiz AI ${new Date().toLocaleString()}`);
        setQuizQuestions(q.questions || []);
      })
      .catch((err) => console.error("❌ Lỗi tải quiz:", err));
  }, [quizId]);

  const handleFileChange = (e) => setFile(e.target.files[0]);

  // Sinh câu hỏi AI
  const generateAIQuestions = async () => {
    if (!selectedSource) return alert("Chọn nguồn để sinh câu hỏi AI!");
    setLoading(true);

    try {
      const createdBy = (JSON.parse(localStorage.getItem("user")) || {})._id || "000000000000000000000000";
      let content = "";

      if (selectedSource === "text") {
        if (!text.trim()) return alert("Nhập nội dung text!");
        content = text;
      } else if (selectedSource === "file") {
        if (!file) return alert("Chọn file PDF!");
      } else if (selectedSource === "lesson") {
        if (!selectedLesson) return alert("Chọn 1 lesson!");
        content = selectedLesson.content || "";
      }

      const formData = new FormData();
      formData.append("quizId", quizId || "");
      formData.append("createdBy", createdBy);
      formData.append("numQuestions", numQuestions);
      if (selectedSource === "text" || selectedSource === "lesson") formData.append("text", content);
      if (selectedSource === "file") formData.append("file", file);

      const res = await axios.post("http://localhost:5002/api/quizzes/ai", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      // Chuẩn hóa câu hỏi
      let aiQs = [];
      if (Array.isArray(res.data.quiz)) {
        aiQs = res.data.quiz.map((q) => ({
          questionText: q.questionText || "",
          options: q.options && q.options.length ? q.options : ["", "", "", ""],
          correctAnswers: Array.isArray(q.correctAnswers)
            ? q.correctAnswers.map((c) => String(c)) 
            : [],
          explanation: q.explanation || "",
          points: q.points || 0,
        }));
      }

      // Nếu quiz đã có sẵn, gộp với câu hỏi cũ
      setQuizQuestions((prev) => [...prev, ...aiQs]);
      setSelected(0);
      alert("✅ AI đã sinh câu hỏi, bạn có thể chỉnh sửa!");
    } catch (err) {
      console.error("❌ Lỗi AI generate:", err);
      alert("Không thể tạo câu hỏi AI!");
    } finally {
      setLoading(false);
    }
  };

  const updateQuestion = (index, newQ) => {
    setQuizQuestions((prev) => prev.map((q, i) => (i === index ? newQ : q)));
  };

  // Lưu quiz (tạo mới hoặc cập nhật)
  const saveQuiz = async () => {
    if (quizQuestions.length === 0) return alert("Chưa có câu hỏi nào để lưu!");
    if (!moduleId) return alert("Thiếu moduleId!");

    setLoading(true);
    try {
      const createdBy = (JSON.parse(localStorage.getItem("user")) || {})._id || "000000000000000000000000";
      const payload = {
        module: moduleId,
        title: title || `Quiz AI ${new Date().toLocaleString()}`,
        createdBy,
        type: "ai",
        questions: quizQuestions,
      };

      if (isEditing && quizId) {
        await axios.put(`http://localhost:5002/api/quizzes/${quizId}`, payload);
        alert("✅ Đã cập nhật quiz với câu hỏi AI!");
      } else {
        await axios.post("http://localhost:5002/api/quizzes", payload);
        alert("✅ Đã tạo quiz AI mới!");
      }
    } catch (err) {
      console.error("❌ Lỗi lưu quiz AI:", err);
      alert("Lỗi khi lưu quiz AI.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="grid grid-cols-12 gap-6">
      {/* Left Editor */}
      <div className="col-span-8 bg-white p-6 rounded-2xl shadow-md">
        <h2 className="text-xl font-semibold mb-4 text-gray-700"> Sinh câu hỏi AI</h2>

        {/* Chọn nguồn */}
        <div className="mb-4">
          <label className="block mb-1 font-medium">Chọn nguồn:</label>
          <select
            value={selectedSource}
            onChange={(e) => {
              setSelectedSource(e.target.value);
              setText("");
              setFile(null);
              setSelectedLesson(null);
            }}
            className="border p-2 rounded w-full"
          >
            <option value="">-- Chọn nguồn --</option>
            <option value="text">Nhập text</option>
            <option value="file">Upload PDF</option>
            <option value="lesson">Bài giảng</option>
          </select>
        </div>

        {/* Input tương ứng */}
        {selectedSource === "text" && (
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            rows="4"
            className="w-full border p-2 rounded mb-4"
            placeholder="Nhập nội dung..."
          />
        )}
        {selectedSource === "file" && (
          <div className="mb-4">
            <label className="block mb-1 font-medium">Chọn file PDF:</label>
            <div className="flex items-center gap-3">
              {/* Nút chọn file */}
              <label
                htmlFor="pdf-upload"
                className="px-4 py-2 bg-blue-600 text-white rounded cursor-pointer hover:bg-blue-700"
              >
                Chọn file
              </label>
              {/* Hiển thị tên file */}
              <span className="text-gray-700">
                {file ? file.name : "Chưa chọn file nào"}
              </span>
              {/* Input ẩn */}
              <input
                id="pdf-upload"
                type="file"
                accept=".pdf"
                onChange={handleFileChange}
                className="hidden"
              />
            </div>
          </div>
        )}

        {selectedSource === "lesson" && (
          <select
            value={selectedLesson?._id || ""}
            onChange={(e) => setSelectedLesson(lessons.find((l) => l._id === e.target.value))}
            className="border p-2 rounded w-full mb-4"
          >
            <option value="">-- Chọn lesson --</option>
            {lessons.map((l) => (
              <option key={l._id} value={l._id}>
                {l.title}
              </option>
            ))}
          </select>
        )}

        {/* Số câu hỏi + nút generate */}
        <div className="flex items-center gap-4 mb-4">
          <label>Số câu hỏi:</label>
          <input
            type="number"
            min="1"
            value={numQuestions}
            onChange={(e) => setNumQuestions(e.target.value)}
            className="border p-2 rounded w-20"
          />
          <button
            onClick={generateAIQuestions}
            disabled={loading || !selectedSource}
            className="px-4 py-2 bg-blue-600 text-white rounded"
          >
            {loading ? "Đang tạo..." : " Sinh câu hỏi AI"}
          </button>
        </div>

        {/* Question Editor */}
        {quizQuestions.length > 0 && (
          <>
            <QuestionEditor question={quizQuestions[selected]} index={selected} onChange={(q) => updateQuestion(selected, q)} />
            <div className="mt-4 flex gap-3">
              <button
                onClick={saveQuiz}
                disabled={loading}
                className="px-4 py-2 rounded bg-green-600 text-white"
              >
                {loading ? "Đang lưu..." : isEditing ? " Cập nhật quiz" : " Lưu quiz AI"}
              </button>
            </div>
          </>
        )}
      </div>

      {/* Right Sidebar */}
      <div className="col-span-4">
        <QuestionSidebar questions={quizQuestions} selected={selected} onSelect={(i) => setSelected(i)} />
      </div>
    </div>
  );
};

export default AIQuizBuilder;
