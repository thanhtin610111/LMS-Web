import { useEffect, useState } from "react";
import axios from "axios";
import { Users, ChevronLeft, ChevronRight } from "lucide-react";
import { Link } from "react-router-dom";
import AIChatbot from "../AIChatbot/AIChatbot";
export default function TeacherDashboard({ user }) {
  const [courses, setCourses] = useState([]);
  const [majors, setMajors] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    thumbnail: null,
    major: "",
  });
  const [loading, setLoading] = useState(false);

  const COURSES_PER_PAGE = 12;

  // Lấy khóa học
  useEffect(() => {
    if (!user?._id) return;
    axios
      .get("http://localhost:5002/api/courses")
      .then((res) => {
        const myCourses = res.data.filter((c) => c.teacher?._id === user._id);
        setCourses(myCourses);
      })
      .catch((err) => console.error(err));
  }, [user]);

  // Lấy danh sách ngành học
  useEffect(() => {
    axios
      .get("http://localhost:5002/api/majors")
      .then((res) => setMajors(res.data))
      .catch((err) => console.error(err));
  }, []);

  // Tạo khóa học
  const handleCreateCourse = async () => {
    if (!formData.title.trim()) return alert("Vui lòng nhập tiêu đề!");
    if (!formData.major) return alert("Vui lòng chọn ngành!");

    try {
      setLoading(true);
      const form = new FormData();
      form.append("title", formData.title.trim());
      form.append("description", formData.description?.trim() || "");
      form.append("teacher", user._id);
      form.append("major", formData.major);
      if (formData.thumbnail) form.append("thumbnail", formData.thumbnail);

      const res = await axios.post("http://localhost:5002/api/courses", form);
      setCourses((prev) => [...prev, res.data.course]);
      setFormData({ title: "", description: "", thumbnail: null, major: "" });
      setShowForm(false);
    } catch (err) {
      console.error(err);
      alert(err.response?.data?.message || "Lỗi khi tạo khóa học!");
    } finally {
      setLoading(false);
    }
  };

  // Xóa khóa học
  const handleDelete = async (id) => {
    if (!window.confirm("Bạn có chắc muốn xóa khóa học này?")) return;
    try {
      await axios.delete(`http://localhost:5002/api/courses/${id}`);
      setCourses((prev) => prev.filter((c) => c._id !== id));
    } catch (err) {
      console.error(err);
      alert("Lỗi khi xóa khóa học!");
    }
  };

  
  const totalPages = Math.ceil(courses.length / COURSES_PER_PAGE);
  const startIndex = (currentPage - 1) * COURSES_PER_PAGE;
  const currentCourses = courses.slice(startIndex, startIndex + COURSES_PER_PAGE);

  const goNext = () => {
    if (currentPage < totalPages) setCurrentPage(currentPage + 1);
  };
  const goPrev = () => {
    if (currentPage > 1) setCurrentPage(currentPage - 1);
  };

  return (
    <div className="p-6 bg-white rounded-xl shadow-md">
      
      <div className="flex justify-between items-center mb-5">
        <h3 className="text-2xl font-semibold text-blue-600">Quản lý khoá học</h3>
        <button
          onClick={() => setShowForm(!showForm)}
          className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition"
        >
          {showForm ? "Đóng" : "+ Tạo khoá học mới"}
        </button>
      </div>

    
      {showForm && (
        <div className="border p-4 rounded-xl mb-6 bg-gray-50">
          <input
            type="text"
            placeholder="Tiêu đề khóa học"
            value={formData.title}
            onChange={(e) => setFormData({ ...formData, title: e.target.value })}
            className="border p-2 rounded w-full mb-2"
          />
          <textarea
            placeholder="Mô tả khóa học"
            value={formData.description}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            className="border p-2 rounded w-full mb-2"
          />
          <select
            value={formData.major}
            onChange={(e) => setFormData({ ...formData, major: e.target.value })}
            className="border p-2 rounded w-full mb-2"
          >
            <option value="">-- Chọn ngành học --</option>
            {majors.map((m) => (
              <option key={m._id} value={m._id}>{m.name}</option>
            ))}
          </select>

          <div className="mt-3">
            <label className="block font-semibold text-gray-700 mb-2">Ảnh Thumbnail</label>
            <input
              id="thumbnailUpload"
              type="file"
              accept="image/*"
              onChange={(e) => setFormData({ ...formData, thumbnail: e.target.files[0] })}
              className="hidden"
            />
            <div
              className="flex flex-col items-center justify-center w-40 h-28 border-2 border-dashed border-gray-300 rounded-lg cursor-pointer hover:bg-gray-50 transition"
              onClick={() => document.getElementById("thumbnailUpload").click()}
            >
              <img
                src={formData.thumbnail ? URL.createObjectURL(formData.thumbnail) : "http://localhost:5002/uploads/NoImage.png"}
                alt="Thumbnail Preview"
                className="w-full h-full object-cover rounded-md"
              />
            </div>

            {formData.thumbnail && (
              <div className="flex justify-between items-center mt-2">
                <p className="text-xs text-gray-600 truncate max-w-[70%]">{formData.thumbnail.name}</p>
                <button
                  onClick={() => setFormData({ ...formData, thumbnail: null })}
                  className="text-red-500 hover:text-red-600 text-xs"
                >
                  ✖️ Xóa
                </button>
              </div>
            )}
          </div>

          <button
            onClick={handleCreateCourse}
            disabled={loading}
            className={`px-4 py-2 rounded text-white ${loading ? "bg-blue-400 cursor-not-allowed" : "bg-green-600 hover:bg-green-700 mt-5"}`}
          >
            {loading ? "Đang tạo..." : "Tạo khóa học"}
          </button>
        </div>
      )}

      {/* Danh sách khóa học */}
      {courses.length === 0 ? (
        <p className="text-gray-500">Bạn chưa có khóa học nào.</p>
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {currentCourses.map((course) => (
              <Link
                key={course._id}
                to={`/teacher/course/${course._id}`}
                className="block bg-white border border-gray-200 rounded-2xl overflow-hidden shadow-sm hover:shadow-lg hover:border-blue-400 hover:-translate-y-1 transition-all duration-300 group cursor-pointer"
              >
                <div className="relative">
                  <img
                    src={course.thumbnail}
                    alt="Thumbnail"
                    className="w-full h-40 object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                  <div className="absolute top-2 right-2 flex items-center gap-1 bg-white/80 text-xs px-2 py-1 rounded-lg shadow">
                    <Users size={14} className="text-blue-600" />
                    <span className="text-gray-700">{course.studentsCount || 0}</span>
                  </div>
                </div>
                <div className="p-4">
                  <h4 className="font-semibold text-lg text-gray-800 mb-1 line-clamp-1">{course.title}</h4>
                  <p className="text-sm text-gray-600 mb-2 line-clamp-2">{course.description || "Chưa có mô tả."}</p>
                  <p className="text-xs text-gray-500 mb-3">Ngành: {course.major?.name || "Chưa xác định"}</p>
                  <div className="flex justify-end">
                    <button
                      onClick={(e) => { e.preventDefault(); handleDelete(course._id); }}
                      className="text-red-500 hover:text-red-600 font-medium"
                    >
                      Xóa
                    </button>
                  </div>
                </div>
              </Link>
            ))}
          </div>

       
          <div className="flex justify-center items-center gap-4 mt-[45px] ">
            <button
              onClick={goPrev}
              disabled={currentPage === 1}
              className={`px-2 py-1 rounded-lg border ${currentPage === 1 ? "bg-gray-200 text-gray-400 cursor-not-allowed" : "bg-white hover:bg-gray-100"}`}
            >
              <ChevronLeft size={24} strokeWidth={2} />
            </button>

            <span className="text-gray-700 font-medium">
              Trang {currentPage} / {totalPages}
            </span>

            <button
              onClick={goNext}
              disabled={currentPage === totalPages}
              className={`px-2 py-1 rounded-lg border ${currentPage === totalPages ? "bg-gray-200 text-gray-400 cursor-not-allowed" : "bg-white hover:bg-gray-100"}`}
            >
              <ChevronRight size={24} strokeWidth={2.5} />
            </button>
          </div>
        </>
        
      )}
         <AIChatbot />
    </div>
  );
}
