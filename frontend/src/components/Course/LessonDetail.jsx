import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";
import AIChatbot from "../AIChatbot/AIChatbot";

export default function LessonDetail() {
  const { id, lessonId } = useParams(); // id = courseId
  const navigate = useNavigate();

  const [user, setUser] = useState(null);
  const [lesson, setLesson] = useState({ title: "", content: "" });
  const [loading, setLoading] = useState(true);
  const [completed, setCompleted] = useState(false);
  const [updating, setUpdating] = useState(false);

  // Load user
  useEffect(() => {
    const savedUser = localStorage.getItem("user");
    if (savedUser) setUser(JSON.parse(savedUser));
  }, []);

  // Load lesson content
  useEffect(() => {
    if (!lessonId) return;
    axios
      .get(`http://localhost:5002/api/lessons/${lessonId}`)
      .then((res) => setLesson(res.data))
      .catch((err) => console.error("❌ Lỗi tải bài học:", err))
      .finally(() => setLoading(false));
  }, [lessonId]);

  // Load trạng thái hoàn thành
  useEffect(() => {
    if (!user || !lessonId || !id) return;

    axios
      .get(
        `http://localhost:5002/api/users/${user._id}/course/${id}/lesson/${lessonId}/status`
      )
      .then((res) => setCompleted(res.data.completed))
      .catch((err) => console.error("❌ Lỗi tải trạng thái hoàn thành:", err));
  }, [user, lessonId, id]);

  // --- TOGGLE COMPLETE / UNCOMPLETE ---
  const handleToggleComplete = async () => {
    if (!user) {
      alert("Vui lòng đăng nhập để cập nhật trạng thái.");
      return;
    }

    setUpdating(true);

    try {
      if (completed) {
        // 🔥 Hủy hoàn thành
        await axios.put(
          `http://localhost:5002/api/users/${user._id}/course/${id}/lesson/${lessonId}/uncomplete`
        );
        setCompleted(false);
      } else {
        // 🔥 Đánh dấu hoàn thành
        await axios.put(
          `http://localhost:5002/api/users/${user._id}/course/${id}/lesson/${lessonId}/complete`
        );
        setCompleted(true);
      }
    } catch (err) {
      console.error("❌ Lỗi khi toggle hoàn thành:", err);
    } finally {
      setUpdating(false);
    }
  };

  if (loading)
    return (
      <div className="p-6 text-center text-gray-500">Đang tải bài học...</div>
    );

  return (
    <div className="p-6 max-w-5xl mx-auto">
      <button
        onClick={() => navigate(`/course/${id}`)}
        className="mb-4 text-blue-600 hover:text-blue-800 font-semibold"
      >
        ← Quay lại
      </button>

      <h2 className="text-3xl font-bold text-blue-700 mb-4 text-center mt-5 mb-7">
        {lesson.title}
      </h2>

      <div
        className="prose max-w-none mt-4"
        dangerouslySetInnerHTML={{ __html: lesson.content }}
      />

      {/* Nút toggle hoàn thành */}
      <div className="mt-6 flex items-center gap-4 mr-auto">
        <button
          onClick={handleToggleComplete}
          disabled={updating}
          className={`px-3 py-2 rounded border transition text-sm ${completed
              ? "bg-green-600 text-white border-gray hover:bg-green hover:text-green-400"
              : "bg-gray text-black border-gray hover:bg-gray hover:text-gray-500"

            }`}
        >
          {updating
            ? "Đang cập nhật..."
            : completed
              ? "Đã hoàn thành"
              : "Đánh dấu hoàn thành"}
        </button>
      </div>
            

      <AIChatbot />
    </div>
  );
}
