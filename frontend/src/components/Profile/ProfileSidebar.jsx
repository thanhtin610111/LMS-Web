import { useNavigate } from "react-router-dom";
import AvatarDisplay from "../MainContent/AvatarDisplay";

export default function ProfileSidebar({ user, activeTab }) {
  const navigate = useNavigate();

  let menuItems = [];

  if (user.role === "student") {
    menuItems = [
      { key: "overview", label: "Tổng quan" },
      { key: "dashboard", label: "Khóa học của tôi" },
      { key: "settings", label: "Cài đặt tài khoản" },
    ];
  } else if (user.role === "teacher") {
    menuItems = [
      { key: "overview", label: "Tổng quan" },
      { key: "dashboard", label: "Quản lý Khóa học" },
      { key: "settings", label: "Cài đặt tài khoản" },
    ];
  } else if (user.role === "admin") {
    menuItems = [
      { key: "overview", label: "Tổng quan" },
      { key: "manage-user", label: "Quản lý người dùng" },
      { key: "manage-course", label: "Quản lý các khóa học" },
    ];
  }

  return (
    <aside className="w-64 bg-white border-r shadow-sm p-5">
      <div className="flex flex-col items-center mb-6">
        <AvatarDisplay user={user} size={80} className="mx-auto" />
        <h3 className="font-semibold text-blue-600 mt-2">{user.name}</h3>
        <p className="text-sm text-gray-500">
          {user.role === "student"
            ? "Học sinh / Sinh viên"
            : user.role === "teacher"
            ? "Giảng viên"
            : "Quản trị viên"}
        </p>
      </div>

      <nav className="space-y-2">
        {menuItems.map((item) => (
          <button
            key={item.key}
            onClick={() => navigate(`/profile?tab=${item.key}`)} 
            className={`w-full text-left px-3 py-2 rounded-lg transition 
              ${activeTab === item.key ? "bg-blue-600 text-white" : "hover:bg-gray-100 text-gray-700"}`}
          >
            {item.label}
          </button>
        ))}
      </nav>
    </aside>
  );
}
     