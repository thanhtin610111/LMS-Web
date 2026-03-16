import { useEffect, useState } from "react";
import AvatarDisplay from "./AvatarDisplay"; // ✅ import component avatar chung

export default function LoginBox() {
  const [user, setUser] = useState(null);

  useEffect(() => {
    // ✅ Lấy dữ liệu user từ localStorage khi component mount
    const storedUser = localStorage.getItem("user");
    if (storedUser) {
      setUser(JSON.parse(storedUser));
    }
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setUser(null);
    window.location.reload(); // Reload để cập nhật lại giao diện
  };

  // 🟢 Nếu user đã đăng nhập
  if (user) {
    return (
      <div className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm hover:shadow-md transition text-center">
        <div className="flex items-center justify-center space-x-4">
          <h4 className="font-semibold text-blue-600 text-lg">
            Xin chào, {user.name || "Người dùng"}
          </h4>

          {/* ✅ Hiển thị avatar từ component dùng chung */}
          <AvatarDisplay user={user} size={40} />
        </div>

        <p className="text-sm text-gray-600 mt-1 mr-auto">
          <span className="font-medium">
            {user.role === "student"
              ? "Học sinh / Sinh viên"
              : user.role === "teacher"
              ? "Giảng viên"
              : "Quản trị viên"}
          </span>
        </p>

        {/* ⚙️ Các chức năng */}
        <div className="mt-4 space-y-2">
          <a
            href="/profile"
            className="block text-center w-full px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
          >
            Hồ sơ của tôi
          </a>

          <a
            href="/my-courses"
            className="block text-center w-full px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition"
          >
            Khóa học của tôi
          </a>

          <button
            onClick={handleLogout}
            className="w-full px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition"
          >
            Đăng xuất
          </button>
        </div>
      </div>
    );
  }

  // 🚪 Nếu chưa đăng nhập
  return (
    <div className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm hover:shadow-md transition text-center">
      <h4 className="font-semibold text-blue-600 text-lg">Đăng nhập</h4>
      <p className="text-sm text-gray-600 mt-2">
        Đăng nhập để theo dõi tiến độ học tập và kết quả quiz của bạn.
      </p>
      <div className="mt-4">
        <a
          href="/login"
          className="inline-block w-full text-center px-4 py-2 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 active:scale-95 no-underline transition transform"
        >
          Đăng nhập
        </a>
      </div>
    </div>
  );
}
