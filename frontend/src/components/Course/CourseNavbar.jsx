import { NavLink, Outlet, useParams, useNavigate } from "react-router-dom";

export default function CourseNavbar() {
  const { id } = useParams();
  const navigate = useNavigate();

  const tabStyle = ({ isActive }) =>
    `px-4 py-2 text-sm font-medium border-b-2 transition-all duration-200 ${
      isActive
        ? "border-blue-600 text-orange-500"
        : "border-transparent text-gray-700 hover:text-blue-600 hover:border-blue-300"
    }`;

  return (
    <div className="max-w-6xl mx-auto mt-8">
      <button
        onClick={() => navigate(`/profile?tab=dashboard`)}
       className="mb-4 text-blue-600 hover:text-blue-800 font-semibold"
      >
        ← Quay lại khóa học 
      </button>

      {/* 🔹 Tiêu đề khóa học */}
      <h1 className="text-2xl font-bold text-yellow-700 mb-4">
        Quản lý khóa học
      </h1>

      {/* 🔹 Thanh tab điều hướng */}
      <div className="border-b border-gray-200 mb-6">
        <nav className="flex space-x-6">
          <NavLink end to={`/teacher/course/${id}`} className={tabStyle}>
            Khoá học
          </NavLink>
          <NavLink to={`/teacher/course/${id}/members`} className={tabStyle}>
            Danh sách thành viên
          </NavLink>
          <NavLink to={`/teacher/course/${id}/module`} className={tabStyle}>
            Bài giảng
          </NavLink>
        </nav>
      </div>

      <Outlet />
    </div>
  );
}
