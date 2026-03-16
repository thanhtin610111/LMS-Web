import { useEffect, useState } from "react";
import axios from "axios";
import {
  Search,
  Trash2,
  BookOpen,
  Layers,
  ChevronLeft,
  ChevronRight,
  Plus,
} from "lucide-react";
import { useNavigate } from "react-router-dom";

export default function AdminManageCourse() {
  const [activeTab, setActiveTab] = useState("course");
  const navigate = useNavigate();

  // Course state
  const [courses, setCourses] = useState([]);
  const [searchCourse, setSearchCourse] = useState("");

  // Major state
  const [majors, setMajors] = useState([]);
  const [searchMajor, setSearchMajor] = useState("");
  const [newMajor, setNewMajor] = useState("");

  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const ITEMS_PER_PAGE = 12;

  const fetchCourses = () => {
    axios
      .get("http://localhost:5002/api/courses")
      .then((res) => setCourses(res.data))
      .catch((err) => console.error(err));
  };


  const fetchMajors = () => {
    axios
      .get("http://localhost:5002/api/majors")
      .then((res) => setMajors(res.data))
      .catch((err) => console.error(err));
  };

  useEffect(() => {
    if (activeTab === "course") fetchCourses();
    if (activeTab === "major") fetchMajors();
  }, [activeTab]);


  const deleteCourse = async (id) => {
    if (!window.confirm("Bạn chắc chắn muốn xóa khóa học này?")) return;
    try {
      await axios.delete(`http://localhost:5002/api/courses/${id}`);
      setCourses((prev) => prev.filter((c) => c._id !== id));
    } catch {
      alert("Lỗi khi xóa khóa học!");
    }
  };

  const deleteMajor = async (id) => {
    if (!window.confirm("Xóa ngành học này? Tất cả khóa học thuộc ngành sẽ mất liên kết.")) return;
    try {
      await axios.delete(`http://localhost:5002/api/majors/${id}`);
      setMajors((prev) => prev.filter((m) => m._id !== id));
    } catch {
      alert("Lỗi khi xóa ngành học!");
    }
  };

  const createMajor = async () => {
    if (!newMajor.trim()) return alert("Tên ngành không được trống");

    try {
      const res = await axios.post("http://localhost:5002/api/majors", {
        name: newMajor,
      });
      setMajors((prev) => [...prev, res.data]);
      setNewMajor("");
    } catch {
      alert("Lỗi khi tạo ngành học!");
    }
  };

  const filteredCourses = courses.filter((c) =>
    c.title.toLowerCase().includes(searchCourse.toLowerCase())
  );

  const filteredMajors = majors.filter((m) =>
    m.name.toLowerCase().includes(searchMajor.toLowerCase())
  );

  // Pagination logic
  const totalPages = Math.ceil(
    (activeTab === "course" ? filteredCourses.length : filteredMajors.length) /
    ITEMS_PER_PAGE
  );

  const currentItems =
    activeTab === "course"
      ? filteredCourses.slice(
        (currentPage - 1) * ITEMS_PER_PAGE,
        currentPage * ITEMS_PER_PAGE
      )
      : filteredMajors.slice(
        (currentPage - 1) * ITEMS_PER_PAGE,
        currentPage * ITEMS_PER_PAGE
      );

  return (
    <div className="p-6 bg-white rounded-xl shadow-md">
      {/* HEADER */}
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-semibold text-blue-600 flex items-center gap-2">
          <Layers size={26} /> Quản lý khóa học
        </h2>
      </div>

      {/* TABS */}
      <div className="flex mb-6 border-b">
        <button
          onClick={() => { setActiveTab("course"); setCurrentPage(1); }}
          className={`px-5 py-2 text-sm font-medium border-b-2 transition ${activeTab === "course"
              ? "border-blue-600 text-blue-600"
              : "border-transparent text-gray-600 hover:text-blue-600"
            }`}
        >
          Khóa học
        </button>

        <button
          onClick={() => { setActiveTab("major"); setCurrentPage(1); }}
          className={`px-5 py-2 text-sm font-medium border-b-2 transition ${activeTab === "major"
              ? "border-blue-600 text-blue-600"
              : "border-transparent text-gray-600 hover:text-blue-600"
            }`}
        >
          Ngành học
        </button>
      </div>

      {activeTab === "course" && (
        <>
          <div className="relative mb-6">
            <Search className="absolute left-2 top-2.5 text-gray-400" size={18} />
            <input
              type="text"
              placeholder="Tìm khóa học..."
              value={searchCourse}
              onChange={(e) => setSearchCourse(e.target.value)}
              className="border border-gray-300 pl-8 pr-3 py-2 rounded-lg w-72 text-sm focus:ring-2 focus:ring-blue-400"
            />
          </div>


          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {currentItems.map((c) => (
              <div
                key={c._id}
                onClick={() => navigate(`/course/${c._id}`)}
                className="bg-white border border-gray-200 rounded-xl p-4 shadow-sm hover:shadow-md transition cursor-pointer"
              >
                <div className="flex gap-3">
                  <img
                    src={c.thumbnail || "https://via.placeholder.com/150?text=No+Thumbnail"}
                    className="w-20 h-20 rounded-md object-cover border"
                    alt="thumbnail"
                  />

                  <div>
                    <p className="font-semibold text-gray-800">{c.title}</p>
                    <p className="text-sm text-gray-500">
                      GV: {c.teacher?.name || "Không có"}
                    </p>
                    <p className="text-xs text-blue-600 mt-1 flex items-center gap-1">
                      <BookOpen size={14} /> {c.major?.name || "Không có ngành"}
                    </p>
                  </div>
                </div>

                {/* Delete */}
                <div className="flex justify-end mt-4 gap-3">
                  {/* Edit */}
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      navigate(`/admin/course/edit/${c._id}`);
                    }}
                    className="text-blue-500 hover:text-blue-700 flex items-center gap-1 text-sm"
                  >
                     Sửa
                  </button>

                  {/* Delete */}
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      deleteCourse(c._id);
                    }}
                    className="text-red-500 hover:text-red-700 flex items-center gap-1 text-sm"
                  >
                    <Trash2 size={16} /> Xóa
                  </button>
                </div>

              </div>
            ))}
          </div>
        </>
      )}

      {activeTab === "major" && (
        <div>
          <div className="flex gap-3 mb-6">
            <input
              type="text"
              placeholder="Tên ngành học..."
              value={newMajor}
              onChange={(e) => setNewMajor(e.target.value)}
              className="border border-gray-300 px-3 py-2 rounded-lg w-72 text-sm"
            />
            <button
              onClick={createMajor}
              className="bg-blue-600 text-white px-4 py-2 rounded-lg flex items-center gap-2"
            >
              <Plus size={16} /> Thêm ngành
            </button>
          </div>

          <div className="relative mb-6">
            <Search className="absolute left-2 top-2.5 text-gray-400" size={18} />
            <input
              type="text"
              placeholder="Tìm ngành học..."
              value={searchMajor}
              onChange={(e) => setSearchMajor(e.target.value)}
              className="border border-gray-300 pl-8 pr-3 py-2 rounded-lg w-72 text-sm"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {currentItems.map((m) => (
              <div
                key={m._id}
                className="border p-4 rounded-xl shadow-sm hover:shadow-md transition flex justify-between items-center"
              >
                <span className="font-medium text-gray-800">{m.name}</span>

                <button
                  onClick={() => deleteMajor(m._id)}
                  className="text-red-500 hover:text-red-700"
                >
                  <Trash2 size={18} />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {totalPages > 1 && (
        <div className="flex justify-center items-center gap-4 mt-6">
          <button
            disabled={currentPage === 1}
            onClick={() => setCurrentPage(currentPage - 1)}
            className="px-3 py-1 border rounded-lg bg-white hover:bg-gray-100 disabled:bg-gray-200 disabled:text-gray-400"
          >
            <ChevronLeft size={24} />
          </button>

          <span className="font-medium text-gray-700">
            Trang {currentPage}/{totalPages}
          </span>

          <button
            disabled={currentPage === totalPages}
            onClick={() => setCurrentPage(currentPage + 1)}
            className="px-3 py-1 border rounded-lg bg-white hover:bg-gray-100 disabled:bg-gray-200 disabled:text-gray-400"
          >
            <ChevronRight size={24} />
          </button>
        </div>
      )}
    </div>
  );
}
