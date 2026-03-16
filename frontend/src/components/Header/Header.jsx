import { useEffect, useState, useRef } from "react";
import { ChevronDown } from "lucide-react";
import AvatarDisplay from "../MainContent/AvatarDisplay";

export default function Header() {
  const [user, setUser] = useState(null);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const dropdownRef = useRef(null);

  useEffect(() => {
    const storedUser = localStorage.getItem("user");
    if (storedUser) setUser(JSON.parse(storedUser));

    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // 👉 CHỨC NĂNG SEARCH
  const handleSearch = (e) => {
    if (e.key === "Enter") {
      const keyword = searchQuery.trim();
      if (keyword.length > 0) {
        window.location.href = `/courses?search=${encodeURIComponent(keyword)}`;
      }
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setUser(null);
    window.location.reload();
  };

  return (
    <header className="bg-white border-b shadow-sm sticky top-0 z-50">
      <div className="w-full flex items-center justify-between px-8 py-4">

        {/* LEFT */}
        <div className="flex items-center space-x-3 flex-grow">
          <a href="/">
            <img
              src="http://localhost:5002/uploads/logoLMS2.png"
              alt="LMS+"
              className="h-15 w-auto"
            />
          </a>

          <span className="text-sm text-gray-500">
            Hệ thống học tập thông minh
          </span>

          {/* NAV */}
          <nav className="flex items-center space-x-5 text-gray-700 ml-5">
            <a href="/" className="hover:text-blue-600 text-gray-800">
              Trang chủ
            </a>
            <a href="/courses" className="hover:text-blue-600 text-gray-700">
              Khóa học
            </a>
            <a href="/profile?tab=overview" className="hover:text-blue-600 text-gray-700">
              Báo cáo
            </a>
          </nav>

          <div className="relative flex-grow ml-5">
            <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-gray-400">
              <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                      d="M21 21l-4.35-4.35M11 19a8 8 0 100-16 8 8 0 000 16z" />
              </svg>
            </span>

            <input
              type="text"
              placeholder="Tìm kiếm khóa học..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyDown={handleSearch}
              className="pl-10 pr-3 py-2 border rounded-lg w-95 focus:outline-none focus:ring-2 focus:ring-blue-400 focus:border-blue-400 text-gray-500"
            />
          </div>
        </div>

      
        {!user ? (
          <a
            href="/login"
            className="bg-blue-600 text-white px-5 py-2 rounded-lg font-medium hover:bg-blue-700 transition shadow-sm"
          >
            Đăng nhập
          </a>
        ) : (
          <div className="relative" ref={dropdownRef}>
            <button
              onClick={() => setDropdownOpen((prev) => !prev)}
              className="flex items-center space-x-2 focus:outline-none hover:bg-gray-50 px-3 py-2 rounded-lg transition"
            >
              <AvatarDisplay user={user} size={38} />
              <span className="font-medium text-blue-600">
                {user.name || "Người dùng"}
              </span>
              <ChevronDown
                size={18}
                className={`text-blue-500 transition-transform ${
                  dropdownOpen ? "rotate-180" : ""
                }`}
              />
            </button>

            {dropdownOpen && (
              <div className="absolute right-0 mt-3 w-60 bg-white border border-gray-200 rounded-xl shadow-lg z-50">
                <div className="absolute -top-2 right-6 w-3 h-3 bg-white border-l border-t border-gray-200 rotate-45"></div>

                <div className="p-4 border-b text-sm text-gray-600">
                  <p className="font-semibold text-gray-800 text-base">
                    {user.name}
                  </p>
                  <p className="text-xs text-gray-500">
                    {user.role === "teacher"
                      ? "Giảng viên"
                      : user.role === "student"
                      ? "Học viên"
                      : "Quản trị viên"}
                  </p>
                </div>

                <ul className="text-sm text-gray-700">
                  <li>
                    <a href="/profile?tab=overview" className="block px-5 py-3 hover:bg-blue-50 transition">
                      Hồ sơ cá nhân
                    </a>
                  </li>

                  <li>
                    <a href="/profile?tab=dashboard" className="block px-5 py-3 hover:bg-blue-50 transition">
                      Khóa học của tôi
                    </a>
                  </li>

                  <li>
                    <button
                      onClick={handleLogout}
                      className="block w-full text-left px-5 py-3 text-red-500 hover:bg-red-50 transition"
                    >
                      Đăng xuất
                    </button>
                  </li>
                </ul>
              </div>
            )}
          </div>
        )}
      </div>
    </header>
  );
}
