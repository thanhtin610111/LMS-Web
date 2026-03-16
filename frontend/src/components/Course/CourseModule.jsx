import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import axios from "axios";
import { DragDropContext, Droppable, Draggable } from "@hello-pangea/dnd";

export default function CourseModules() {
  const { id } = useParams();
  const [modules, setModules] = useState([]);
  const [newModule, setNewModule] = useState({ title: "", order: 0 });
  const [moduleTitles, setModuleTitles] = useState({});
  const [loading, setLoading] = useState(false);

  // Modal state
  const [modal, setModal] = useState({ open: false, type: "", moduleId: "", title: "", file: null });

   const getCurrentUserId = () => {
    const user = JSON.parse(localStorage.getItem("user"));
    return user?._id || null;
  };
  useEffect(() => {
    fetchModules();
  }, [id]);

 
  const fetchModules = async () => {
    try {
      const res = await axios.get(`http://localhost:5002/api/modules/course/${id}`);
      setModules(res.data.sort((a, b) => a.order - b.order));
    } catch (err) {
      console.error("❌ Fetch modules error:", err);
      alert("Không thể tải danh sách module.");
    }
  };


  const handleAddModule = async () => {
    if (!newModule.title.trim()) return alert("Nhập tên module!");
    try {
      setLoading(true);
      const res = await axios.post("http://localhost:5002/api/modules", {
        ...newModule,
        course: id,
        order: modules.length,
      });
      setModules((prev) => [...prev, res.data.module]);
      setNewModule({ title: "", order: 0 });
    } catch (err) {
      console.error("❌ Add module error:", err);
      alert("Không thể thêm module.");
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateModule = async (moduleId, newTitle) => {
    if (!newTitle.trim()) return;
    try {
      await axios.put(`http://localhost:5002/api/modules/${moduleId}`, { title: newTitle });
      setModules((prev) =>
        prev.map((m) => (m._id === moduleId ? { ...m, title: newTitle } : m))
      );
    } catch {
      alert("Lỗi khi cập nhật module!");
    }
  };


  const handleDeleteModule = async (moduleId) => {
    if (!window.confirm("Bạn có chắc muốn xóa module này không?")) return;
    try {
      await axios.delete(`http://localhost:5002/api/modules/${moduleId}`);
      setModules((prev) => prev.filter((m) => m._id !== moduleId));
    } catch {
      alert("Lỗi khi xóa module!");
    } 
  };

 
  const handleAddLesson = async () => {
    if (!modal.title.trim()) return alert("Nhập tiêu đề bài học!");
    try {
      const res = await axios.post("http://localhost:5002/api/lessons", {
        title: modal.title,
        module: modal.moduleId,
      });
      setModules((prev) =>
        prev.map((m) =>
          m._id === modal.moduleId
            ? { ...m, lessons: [...(m.lessons || []), res.data.lesson] }
            : m
        )
      );
      setModal({ open: false, type: "", moduleId: "", title: "" });
    } catch (err) {
      console.error("Add lesson error:", err);
      alert("Lỗi khi thêm bài học!");
    }
  };

  // 🗑️ Xóa lesson
  const handleDeleteLesson = async (lessonId, moduleId) => {
    if (!window.confirm("Bạn có chắc muốn xóa bài học này không?")) return;
    try {
      await axios.delete(`http://localhost:5002/api/lessons/${lessonId}`);
      setModules((prev) =>
        prev.map((m) =>
          m._id === moduleId
            ? { ...m, lessons: m.lessons.filter((l) => l._id !== lessonId) }
            : m
        )
      );
      alert("Đã xóa bài học thành công!");
    } catch (err) {
      console.error("❌ Lỗi khi xóa bài học:", err);
      alert("Không thể xóa bài học!");
    }
  };


  // Thêm quiz
  const handleAddQuiz = async () => {
    if (!modal.title.trim()) return alert("Nhập tiêu đề Quiz!");
    const actualUserId = getCurrentUserId();
    if (!actualUserId) return alert("Không tìm thấy user, vui lòng đăng nhập lại!");

    try {
      const res = await axios.post("http://localhost:5002/api/quizzes", {
        title: modal.title,
        module: modal.moduleId,
        lesson: null,
        createdBy: actualUserId,
        type: "manual",
        questions: [],
      });

      setModules((prev) =>
        prev.map((m) =>
          m._id === modal.moduleId
            ? { ...m, quizzes: [...(m.quizzes || []), res.data.quiz] }
            : m
        )
      );
      setModal({ open: false, type: "", moduleId: "", title: "" });
    } catch (err) {
      console.error("❌ Add Quiz error:", err);
      alert("Không thể thêm Quiz!");
    }
  };

  //  Xóa quiz
  const handleDeleteQuiz = async (quizId, moduleId) => {
    if (!window.confirm("Bạn có chắc muốn xóa Quiz này không?")) return;
    try {
      await axios.delete(`http://localhost:5002/api/quizzes/${quizId}`);
      setModules((prev) =>
        prev.map((m) =>
          m._id === moduleId
            ? { ...m, quizzes: m.quizzes.filter((q) => q._id !== quizId) }
            : m
        )
      );
      alert("Đã xóa Quiz thành công!");
    } catch (err) {
      console.error("❌ Lỗi khi xóa Quiz:", err);
      alert("Không thể xóa Quiz!");
    }
  };

  //  Upload SCORM
  const handleUploadScorm = async () => {
    const file = modal?.file;
    const title = modal?.title || file?.name?.replace(".zip", "") || "SCORM";

    if (!file) {
      return alert("Vui lòng chọn tệp SCORM!");
    }

    try {
      const formData = new FormData();
      formData.append("module", modal.moduleId);
      formData.append("title", title);
      formData.append("file", file);

      const res = await axios.post("http://localhost:5002/api/scorms/upload", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      setModules((prev) =>
        prev.map((m) =>
          m._id === modal.moduleId
            ? { ...m, scorms: [...(m.scorms || []), res.data.scorm] }
            : m
        )
      );

      alert("Upload File thành công!");
      setModal({ open: false, type: "", moduleId: "", title: "", file: null });
    } catch (err) {
      console.error("❌ Upload SCORM error:", err);
      alert("Lỗi khi upload SCORM.");
    }
  };
  const handleDeleteScorm = async (scormId, moduleId) => {
    if (!window.confirm("Bạn có chắc muốn xóa SCORM này không?")) return;

    try {
      await axios.delete(`http://localhost:5002/api/scorms/${scormId}`);
      //  Cập nhật UI sau khi xóa
      setModules((prev) =>
        prev.map((m) =>
          m._id === moduleId
            ? { ...m, scorms: m.scorms.filter((s) => s._id !== scormId) }
            : m
        )
      );

      alert("Đã xóa SCORM thành công!");
    } catch (err) {
      console.error("❌ Lỗi khi xóa SCORM:", err);
      alert("Không thể xóa SCORM!");
    }
  };


  const handleDragEnd = async (result) => {
    if (!result.destination) return;

    // Copy array module
    const reordered = Array.from(modules);
    const [moved] = reordered.splice(result.source.index, 1);
    reordered.splice(result.destination.index, 0, moved);

    // Gán lại order theo index
    const updated = reordered.map((m, index) => ({
      ...m,
      order: index, // ✅ phải là number
    }));

    setModules(updated);

    try {
      console.log("Modules to reorder:", updated.map(({ _id, order }) => ({ _id, order })));

      await axios.put("http://localhost:5002/api/modules/reorder", {
        modules: updated
          .filter(m => m._id) // bỏ qua module chưa có _id
          .map(({ _id, order }) => ({ _id, order: Number(order) })),
      });

      console.log("Reorder module thành công!");
    } catch (err) {
      console.error("❌ Lỗi cập nhật thứ tự module:", err);
      alert("Cập nhật thứ tự module thất bại!");
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 mt-8">
      <div className="bg-white shadow-md rounded-2xl p-6 border border-gray-100">
        <h2 className="text-2xl font-bold text-blue-700 mb-6 flex items-center gap-2">
          Quản lý Module & Nội dung
        </h2>

        {/* Form thêm module */}
        <div className="border-b pb-5 mb-5">
          <h4 className="font-semibold text-gray-700 mb-3"> Thêm Module mới</h4>
          <div className="flex gap-3">
            <input
              type="text"
              placeholder="Nhập tên module (VD: Tuần 1, Bài đọc...)"
              value={newModule.title}
              onChange={(e) => setNewModule({ ...newModule, title: e.target.value })}
              className="flex-1 border border-gray-300 p-2 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <button
              onClick={handleAddModule}
              disabled={loading}
              className={`px-4 py-2 rounded-lg text-white transition-all ${loading ? "bg-gray-400" : "bg-green-600 hover:bg-green-700"
                }`}
            >
              {loading ? "Đang tạo..." : "Tạo"}
            </button>
          </div>
        </div>

        {/* Danh sách module */}
        <DragDropContext onDragEnd={handleDragEnd}>
          <Droppable droppableId="modules">
            {(provided) => (
              <div {...provided.droppableProps} ref={provided.innerRef}>
                {modules.length === 0 ? (
                  <p className="text-gray-500 text-center italic">Chưa có module nào.</p>
                ) : (
                  modules.map((mod, index) => (
                    <Draggable key={mod._id} draggableId={mod._id} index={index}>
                      {(provided) => (
                        <div
                          {...provided.draggableProps}
                          {...provided.dragHandleProps}
                          ref={provided.innerRef}
                          className="mb-5 bg-white rounded-xl border border-gray-200 shadow-sm hover:shadow-md transition-shadow p-5"
                        >
                          {/* Tiêu đề*/}
                          <div className="flex justify-between items-center mb-4">
                            <input
                              type="text"
                              value={moduleTitles[mod._id] ?? mod.title}
                              onChange={(e) =>
                                setModuleTitles({ ...moduleTitles, [mod._id]: e.target.value })
                              }
                              onBlur={() =>
                                handleUpdateModule(mod._id, moduleTitles[mod._id] ?? mod.title)
                              }
                              className="font-semibold text-lg text-gray-800 bg-transparent border-b border-gray-300 focus:outline-none focus:border-blue-500 w-full mr-3"
                            />
                            <button
                              onClick={() => handleDeleteModule(mod._id)}
                              className="text-red-500 hover:text-red-700 text-sm font-medium"
                            >
                              Xóa
                            </button>
                          </div>

                          {/* Danh sách nội dung module */}
                          <div className="ml-2">
                            {mod.lessons?.length || mod.scorms?.length || mod.quizzes?.length ? (
                              <ul className="space-y-2 mb-4 pl-3 border-l-2 border-blue-200">

                                {/* Bài học */}
                                {mod.lessons?.map((lesson) => (
                                  <li key={lesson._id} className="flex justify-between items-center">
                                    <a
                                       href={`/teacher/course/${id}/module/${mod._id}/lesson/${lesson._id}`}
                                      className="text-blue-800 hover:text-blue-500 font-medium transition-colors hover:underline"
                                    >
                                      ● {lesson.title}
                                    </a>
                                    <button
                                      onClick={() => handleDeleteLesson(lesson._id, mod._id)}
                                      className="text-red-500 hover:text-red-600 text-sm font-semibold"
                                    >
                                      Xóa
                                    </button>
                                  </li>
                                ))}

                                {/* SCORM */}
                                {mod.scorms?.map((scorm) => {
                                  const fileName = scorm.title || scorm.fileUrl?.split("/").pop()?.replace(".zip", "") || "SCORM";
                                  return (
                                    <li key={scorm._id} className="flex justify-between items-center">
                                      <a
                                        href={scorm.fileUrl}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="text-purple-700 hover:text-purple-500 font-medium transition-colors hover:underline"
                                      >
                                        ● {fileName}
                                      </a>
                                      <button
                                        onClick={() => handleDeleteScorm(scorm._id, mod._id)}
                                        className="text-red-500 hover:text-red-600 text-sm font-semibold"
                                      >
                                        Xóa
                                      </button>
                                    </li>
                                  );
                                })}

                                {/* Quiz */}
                                {mod.quizzes?.map((quiz) => (
                                  <li key={quiz._id} className="flex justify-between items-center">
                                    <a
                                      href={`/teacher/course/${id}/module/${mod._id}/quizzes/${quiz._id}`}
                                      className="text-yellow-700 hover:text-yellow-500 font-medium transition-colors hover:underline"
                                    >
                                      ● {quiz.title}
                                    </a>
                                    <button
                                      onClick={() => handleDeleteQuiz(quiz._id, mod._id)}
                                      className="text-red-500 hover:text-red-600 text-sm font-semibold"
                                    >
                                      Xóa
                                    </button>
                                  </li>
                                ))}
                              </ul>
                            ) : (
                              <p className="text-gray-500 mb-3 italic">Chưa có nội dung nào.</p>
                            )}

                            {/* Nút thêm nội dung */}
                            <div className="flex gap-3 mt-3">
                              <button
                                onClick={() => setModal({ open: true, type: "lesson", moduleId: mod._id })}
                                className="bg-blue-600 text-white px-3 py-2 rounded-lg hover:bg-blue-700"
                              >
                                Thêm Bài học
                              </button>
                              <button
                                onClick={() => setModal({ open: true, type: "quiz", moduleId: mod._id })}
                                className="bg-yellow-500 text-white px-3 py-2 rounded-lg hover:bg-yellow-600"
                              >
                                Quiz
                              </button>
                              <button
                                onClick={() => setModal({ open: true, type: "scorm", moduleId: mod._id })}
                                className="bg-purple-600 text-white px-3 py-2 rounded-lg hover:bg-purple-700"
                              >
                                Upload File
                              </button>
                            </div>
                          </div>
                        </div>
                      )}
                    </Draggable>
                  ))
                )}
                {provided.placeholder}
              </div>
            )}
          </Droppable>
        </DragDropContext>
      </div>

      {/* Modal thêm Lesson / Quiz / SCORM */}
      {modal.open && (
        <div className="fixed inset-0 flex items-center justify-center z-50 backdrop-blur-sm">
          <div className="bg-white p-6 rounded-2xl w-96 border-2 border-blue-600 shadow-2xl">
            <h3 className="text-xl font-bold mb-4 text-center text-blue-700">
              {modal.type === "lesson"
                ? "Thêm Bài học"
                : modal.type === "quiz"
                  ? "Thêm Quiz"
                  : "Upload File"}
            </h3>

            {modal.type === "scorm" ? (
              <div className="flex flex-col gap-3">
                <div className="border-2 border-dashed border-blue-400 rounded-lg p-4 cursor-pointer hover:bg-blue-50 transition">
                  <label htmlFor="scormFile" className="cursor-pointer block text-center text-gray-700">
                    {modal.file ? `📦 ${modal.file.name}` : "Chọn tệp (.zip)"}
                  </label>
                  <input
                    id="scormFile"
                    type="file"
                    accept=".zip"
                    className="hidden"
                    onChange={(e) =>
                      setModal({
                        ...modal,
                        file: e.target.files?.[0],
                        title: e.target.files?.[0]?.name.replace(".zip", "") || "",
                      })
                    }
                  />
                </div>
              </div>
            ) : (
              <input
                type="text"
                placeholder={`Nhập tiêu đề ${modal.type === "quiz" ? "quiz" : "bài học"}...`}
                value={modal.title}
                onChange={(e) => setModal({ ...modal, title: e.target.value })}
                className="w-full border border-gray-300 p-2 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 mb-3 placeholder-gray-400"
              />
            )}

            <div className="flex justify-end gap-3 mt-4">
              <button
                onClick={() => setModal({ open: false, type: "", moduleId: "", title: "", file: null })}
                className="px-4 py-2 bg-gray-200 rounded-lg hover:bg-gray-300 text-gray-700"
              >
              Hủy
              </button>
              <button
                onClick={
                  modal.type === "lesson"
                    ? handleAddLesson
                    : modal.type === "quiz"
                      ? handleAddQuiz
                      : handleUploadScorm
                }
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-semibold"
              >
              Tạo
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
