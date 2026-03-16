import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import { Users } from "lucide-react";
import { ChevronLeft,ChevronRight } from "lucide-react";
export default function StudentDashboard({ user }) {
  const [courses, setCourses] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);

  const COURSES_PER_PAGE = 12;

  useEffect(() => {
    if (!user?.courses) return;

    const fetchCourses = async () => {
      console.log("User:", user);
console.log("User.courses:", user?.courses);
      try {
        const promises = user.courses.map((c) =>
          axios.get(`http://localhost:5002/api/courses/${c.courseId}`)
        );

        const results = await Promise.all(promises);

        const merged = results.map((res, index) => ({
          ...res.data,
          progress: user.courses[index].progress,
        }));

        setCourses(merged);
      } catch (err) {
        console.error("❌ Lỗi tải khoá học:", err);
      }
    };

    fetchCourses();
  }, [user]);

 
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
    <div>
      <h3 className="text-xl font-semibold mb-4">Khoá học của bạn</h3>

      {courses.length === 0 ? (
        <p className="text-gray-500">Bạn chưa tham gia khoá học nào.</p>
      ) : (
        <>
          {/* GRID COURSES */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {currentCourses.map((course) => (
              <Link
                key={course._id}
                to={`/course/${course._id}`}
                className="block bg-white border border-gray-200 rounded-2xl overflow-hidden shadow-sm hover:shadow-lg hover:border-blue-400 hover:-translate-y-1 transition-all duration-300 group"
              >
                <div className="relative">
                  <img
                    src={course.thumbnail}
                    alt={course.title}
                    className="w-full h-40 object-cover group-hover:scale-105 transition-transform duration-300"
                  />

                  <div className="absolute top-2 right-2 flex items-center gap-1 bg-white/80 text-xs px-2 py-1 rounded-lg shadow">
                    <Users size={14} className="text-blue-600" />
                    <span className="text-gray-700">{course.studentsCount || 0}</span>
                  </div>
                </div>

                <div className="p-4">
                  <h4 className="font-semibold text-lg text-blue-600 mb-1 line-clamp-1">
                    {course.title}
                  </h4>

                  <p className="text-sm text-gray-600 mb-2 line-clamp-2">
                    {course.description || "Chưa có mô tả."}
                  </p>

                  <p className="text-base text-gray-600 mb-2">
                    Ngành: {course.major?.name}
                  </p>

                  <p className="text-base font-semibold text-gray-600 mb-2">
                    Giảng Viên: {course.teacher?.name}
                  </p>

                  {/* Progress Bar */}
                  <div className="w-full h-2 bg-gray-200 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-blue-600 transition-all duration-500"
                      style={{ width: `${course.progress}%` }}
                    ></div>
                  </div>

                  <p className="text-base text-gray-500 mb-3 mt-3">
                    Tiến độ:{" "}
                    <span className="text-blue-600 font-semibold">
                      {course.progress}%
                    </span>
                  </p>
                </div>
              </Link>
            ))}
          </div>

          {/* PAGINATION */}
          <div className="flex justify-center items-center gap-4 mt-45">
            <button
              onClick={goPrev}
              disabled={currentPage === 1}
              className={`px-2 py-1 rounded-lg border ${
                currentPage === 1
                  ? "bg-gray-200 text-gray-400 cursor-not-allowed"
                  : "bg-white hover:bg-gray-100"
              }`}
            >
               <ChevronLeft size={24} strokeWidth={2} />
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
              <ChevronRight size={24} strokeWidth={2.5} />
            </button>
          </div>
        </>
      )}
    </div>
  );
}
