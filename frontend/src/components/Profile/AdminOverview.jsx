import { useEffect, useState } from "react";
import axios from "axios";
import { ChevronLeft, ChevronRight } from "lucide-react";
import AIChatbot from "../AIChatbot/AIChatbot";

export default function AdminOverview() {
  const [overview, setOverview] = useState(null);
  const [loading, setLoading] = useState(true);

  const [currentPage, setCurrentPage] = useState(1);
  const COURSES_PER_PAGE = 6;

  useEffect(() => {
    const fetchOverview = async () => {
      try {
        setLoading(true);
        const res = await axios.get("http://localhost:5002/api/users/admin/overview"); // endpoint admin
        setOverview(res.data);
      } catch (err) {
        console.error(err);
        alert("Lỗi khi lấy dữ liệu tổng quan.");
      } finally {
        setLoading(false);
      }
    };

    fetchOverview();
  }, []);

  if (loading) return <p className="text-center mt-10">Đang tải dữ liệu...</p>;
  if (!overview) return <p className="text-center mt-10">Không có dữ liệu.</p>;

  const { courses, totalCourses, totalTeachers, totalStudents, totalLessons, totalQuizzes } = overview;
  const totalPages = Math.ceil(courses.length / COURSES_PER_PAGE);
  const startIndex = (currentPage - 1) * COURSES_PER_PAGE;
  const currentCourses = courses.slice(startIndex, startIndex + COURSES_PER_PAGE);

  const goNext = () => currentPage < totalPages && setCurrentPage(currentPage + 1);
  const goPrev = () => currentPage > 1 && setCurrentPage(currentPage - 1);

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-semibold text-green-600">Tổng quan Admin</h2>

      {/* Tổng quan chung */}
      <div className="p-4 bg-white shadow rounded-lg grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <div className="text-center p-2">
          <h3 className="font-medium text-gray-600 mb-1">Tổng số khóa học</h3>
          <p className="text-2xl font-bold text-blue-600">{totalCourses}</p>
        </div>
        <div className="text-center p-2">
          <h3 className="font-medium text-gray-600 mb-1">Tổng giảng viên</h3>
          <p className="text-2xl font-bold text-blue-600">{totalTeachers}</p>
        </div>
        <div className="text-center p-2">
          <h3 className="font-medium text-gray-600 mb-1">Tổng học viên</h3>
          <p className="text-2xl font-bold text-blue-600">{totalStudents}</p>
        </div>
        <div className="text-center p-2">
          <h3 className="font-medium text-gray-600 mb-1">Tổng số bài học</h3>
          <p className="text-2xl font-bold text-blue-600">{totalLessons}</p>
        </div>
        <div className="text-center p-2">
          <h3 className="font-medium text-gray-600 mb-1">Tổng quiz</h3>
          <p className="text-2xl font-bold text-blue-600">{totalQuizzes}</p>
        </div>
      </div>

      {/* Thống kê theo khóa học */}
      <div className="space-y-4">
        <h3 className="text-2xl font-semibold text-green-600">Thống kê theo khóa học</h3>

        {courses.length === 0 ? (
          <p className="text-gray-500">Hiện chưa có khóa học nào.</p>
        ) : (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {currentCourses.map((course) => (
                <div key={course.courseId} className="p-4 bg-white shadow rounded-lg">
                  <h4 className="font-semibold text-blue-600 mb-2">{course.title}</h4>
                  <p className="text-gray-600 text-sm mb-1 font-medium">Ngành: {course.major}</p>
                  <p className="text-gray-600 text-sm mb-1 font-medium">Giảng viên: {course.teacher}</p>
                  <p className="text-gray-600 text-sm mb-1 font-medium">Học viên: {course.studentsCount}</p>
                  <p className="text-gray-600 text-sm mb-1">Bài học: {course.lessonsCount}</p>
                  <p className="text-gray-600 text-sm mb-1">Quiz: {course.quizzesCount}</p>
                  <p className="text-gray-600 text-sm">
                    Điểm trung bình học viên: <span className="font-semibold">{course.averageScore?.toFixed(2) || 0}</span>
                  </p>
                  <p className="text-gray-600 text-sm">
                    Điểm cao nhất học viên: <span className="font-semibold">{course.highestScore?.toFixed(2) || 0}</span>
                  </p>
                </div>
              ))}
            </div>

            {/* Pagination */}
            <div className="flex justify-center items-center gap-4 mt-6">
              <button
                onClick={goPrev}
                disabled={currentPage === 1}
                className={`px-2 py-1 rounded-lg border ${
                  currentPage === 1
                    ? "bg-gray-200 text-gray-400 cursor-not-allowed"
                    : "bg-white hover:bg-gray-100"
                }`}
              >
                <ChevronLeft size={22} />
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
                <ChevronRight size={22} />
              </button>
            </div>
          </>
        )}
      </div>

      <AIChatbot />
    </div>
  );
}
