import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Editor } from "@tinymce/tinymce-react";
import axios from "axios";
import AIChatbot from "../AIChatbot/AIChatbot";
export default function LessonEditor() {
  const { id, lessonId } = useParams();
  const navigate = useNavigate();

  const [lesson, setLesson] = useState({ title: "", content: "" });
  const [loading, setLoading] = useState(false);

  // ✅ Lấy dữ liệu bài học
  useEffect(() => {
    if (!lessonId) return;
    axios
      .get(`http://localhost:5002/api/lessons/${lessonId}`)
      .then((res) => setLesson(res.data))
      .catch((err) => console.error("❌ Lỗi tải bài học:", err));
  }, [lessonId]);

  // ✅ Lưu bài học
  const handleSaveLesson = async () => {
    try {
      setLoading(true);
      await axios.put(`http://localhost:5002/api/lessons/${lessonId}`, lesson);
      alert("✅ Lưu bài học thành công!");
    } catch (err) {
      console.error("❌ Lưu bài học lỗi:", err);
      alert("Không thể lưu bài học!");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-6 max-w-5xl mx-auto">
      <button
        onClick={() => navigate(`/teacher/course/${id}/module/`)}
        className="mb-4 text-blue-600 hover:text-blue-800 font-semibold"
      >
        ← Quay lại module
      </button>

      <h2 className="text-2xl font-bold text-blue-700 mb-5">📝 Soạn bài học</h2>

      <input
        type="text"
        value={lesson.title}
        onChange={(e) => setLesson({ ...lesson, title: e.target.value })}
        placeholder="Nhập tiêu đề bài học..."
        className="w-full border border-gray-300 p-3 rounded-lg mb-4 focus:outline-none focus:ring-2 focus:ring-blue-500"
      />

      {/* ✅ TinyMCE Editor */}
      <Editor
        apiKey="1iiou37v8hg6md82hinvh8l5yhs66pofxe9kw85l1bu3lxpy"
        value={lesson.content}
        onEditorChange={(content) => setLesson({ ...lesson, content })}
        init={{
          height: 550,
          menubar: true,
          plugins:
            "advlist autolink lists link image charmap preview anchor searchreplace visualblocks code fullscreen insertdatetime media table wordcount tabfocus",
          toolbar:
            "undo redo | fontfamily fontsize | bold italic underline forecolor backcolor | alignleft aligncenter alignright | bullist numlist outdent indent | link image media table | code fullscreen | removeformat",

          skin: "oxide",
          content_css: "default",

          font_family_formats:
            "Arial=arial,helvetica,sans-serif;" +
            "Times New Roman=times new roman,times,serif;" +
            "Courier New=courier new,courier,monospace;" +
            "Georgia=georgia,palatino;" +
            "Tahoma=tahoma,arial,helvetica,sans-serif;" +
            "Verdana=verdana,geneva,sans-serif;" +
            "Roboto=Roboto,sans-serif;" +
            "Open Sans=Open Sans,sans-serif;" +
            "Montserrat=Montserrat,sans-serif;" +
            "Comic Sans MS=comic sans ms,sans-serif;",

          fontsize_formats: "10px 12px 14px 16px 18px 24px 32px",

          automatic_uploads: true,
          file_picker_types: "file image media",
          // ✅ Cho phép upload ảnh / video / pdf
          file_picker_callback: (cb, value, meta) => {
            const input = document.createElement("input");
            input.setAttribute("type", "file");

            if (meta.filetype === "file") {
              input.setAttribute("accept", ".pdf");
            } else if (meta.filetype === "image") {
              input.setAttribute("accept", "image/*");
            } else if (meta.filetype === "media") {
              input.setAttribute("accept", "video/*");
            }

            input.onchange = function () {
              const file = this.files[0];
              const formData = new FormData();
              formData.append("file", file);

              axios
                .post("http://localhost:5002/api/uploads/tinymce", formData, {
                  headers: { "Content-Type": "multipart/form-data" },
                })
                .then((res) => {
                  cb(res.data.location);
                })
                .catch(() => alert("❌ Upload thất bại!"));
            };

            input.click();
          },

          // ✅ Cho phép dùng phím Tab để thụt đầu dòng
          setup: (editor) => {
            editor.on("keydown", function (e) {
              if (e.key === "Tab") {
                e.preventDefault();
                editor.execCommand("Indent");
              }
            });
          },
        }}
      />

      <button
        onClick={handleSaveLesson}
        disabled={loading}
        className={`mt-6 px-6 py-3 rounded-lg text-white font-semibold transition ${
          loading ? "bg-gray-400" : "bg-blue-600 hover:bg-blue-700"
        }`}
      >
        {loading ? "Đang lưu..." : " Lưu bài học"}
      </button>
      <AIChatbot />
    </div>
  );
}
