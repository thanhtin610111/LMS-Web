import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import axios from "axios";
import CourseCard from "./CourseCard";
import { ChevronLeft, ChevronRight } from "lucide-react";

export default function AllCourse() {
  const [courses, setCourses] = useState([]);
  const [filtered, setFiltered] = useState([]);
  const [loading, setLoading] = useState(true);
  const [majors, setMajors] = useState([]);
  const [selectedMajor, setSelectedMajor] = useState("");

  const [currentPage, setCurrentPage] = useState(1);
  const COURSES_PER_PAGE = 20;

  const location = useLocation();
  const queryParams = new URLSearchParams(location.search);
  const search = queryParams.get("search")?.toLowerCase() || "";

  // Load courses
  useEffect(() => {
    axios
      .get("http://localhost:5002/api/courses")
      .then((res) => {
        setCourses(res.data);
        setFiltered(res.data);
      })
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  }, []);

  // Load majors
  useEffect(() => {
    axios
      .get("http://localhost:5002/api/majors")
      .then((res) => setMajors(res.data))
      .catch((err) => console.error("Fetch majors error:", err));
  }, []);

  // Filter + Search
  useEffect(() => {
    let data = [...courses];

    if (selectedMajor) {
      data = data.filter((c) => c.major?._id === selectedMajor);
    }

    if (search) {
      data = data.filter((c) => {
        const title = c.title?.toLowerCase() || "";
        const teacher = c.teacher?.name?.toLowerCase() || "";
        const major = c.major?.name?.toLowerCase() || "";

        return (
          title.includes(search) ||
          teacher.includes(search) ||
          major.includes(search)
        );
      });
    }

    setFiltered(data);
    setCurrentPage(1);
  }, [selectedMajor, courses, search]);

  // Pagination
  const totalPages = Math.ceil(filtered.length / COURSES_PER_PAGE);
  const startIndex = (currentPage - 1) * COURSES_PER_PAGE;
  const currentCourses = filtered.slice(
    startIndex,
    startIndex + COURSES_PER_PAGE
  );

  const goNext = () => {
    if (currentPage < totalPages) setCurrentPage(currentPage + 1);
  };

  const goPrev = () => {
    if (currentPage > 1) setCurrentPage(currentPage - 1);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-10">
      {/* HEADER */}
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-3xl font-bold text-blue-600">Danh sách khóa học</h1>

        <select
          value={selectedMajor}
          onChange={(e) => setSelectedMajor(e.target.value)}
          className="w-80 border border-gray-300 p-2 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <option value="">- Lọc theo ngành -</option>
          {majors.map((m) => (
            <option key={m._id} value={m._id}>
              {m.name}
            </option>
          ))}
        </select>
      </div>

   
      {loading ? (
        <p className="text-center text-gray-500">Đang tải...</p>
      ) : filtered.length === 0 ? (
        <p className="text-center text-gray-500 italic">
          Không tìm thấy khóa học nào.
        </p>
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {currentCourses.map((course) => (
              <CourseCard
                key={course._id}
                id={course._id}
                title={course.title}
                teacher={course.teacher?.name || "Không rõ"}
                description={course.description}
                thumbnail={course.thumbnail}
                major={course.major?.name}
                studentsCount={course.studentsCount}
              />
            ))}
          </div>

          <div className="flex justify-center items-center gap-4 mt-10">
            <button
              onClick={goPrev}
              disabled={currentPage === 1}
              className={`px-2 py-1 rounded-lg border ${
                currentPage === 1
                  ? "bg-gray-200 text-gray-400 cursor-not-allowed"
                  : "bg-white hover:bg-gray-100"
              }`}
            >
              <ChevronLeft size={24} />
            </button>

            <span className="text-gray-700 font-medium">
              Trang {currentPage} / {totalPages}
            </span>

            <button
              onClick={goNext}
              disabled={currentPage === totalPages}
              className={`px-2 py-1 rounded-lg border ${
                currentPage === totalPages
                  ? "bg-gray-200 text-gray-400 cursor-not-allowed"
                  : "bg-white hover:bg-gray-100"
              }`}
            >
              <ChevronRight size={24} />
            </button>
          </div>
        </>
      )}
    </div>
  );
}
