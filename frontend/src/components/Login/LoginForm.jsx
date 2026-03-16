import { useState } from "react";
import axios from "axios";
import { jwtDecode } from "jwt-decode";
import { useNavigate } from "react-router-dom";
export default function LoginForm() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  // ✅ Khi người dùng nhập
  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  // ✅ Gửi form đăng nhập
  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage("Đang đăng nhập...");

    try {
      const res = await axios.post("http://localhost:5002/api/users/login", formData
      );
       const token = res.data.user.token; //
      // ✅ Lưu token vào localStorage
      localStorage.setItem("token", res.data.user.token);
      localStorage.setItem("user", JSON.stringify(res.data.user));
      localStorage.setItem("role", res.data.user.role);
      localStorage.setItem("userId", res.data.user._id);

            // ✅ Giải mã token ở đây
        const decoded = jwtDecode(token);
    
        console.log("🔍 Thông tin trong token:", decoded);
        
      setMessage(res.data.message || "Đăng nhập thành công!");
      console.log("✅ User logged in:", res.data.user);
       navigate('/');
    } catch (err) {
      console.error("❌ Login error:", err);
      setMessage(err.response?.data?.message || "Có lỗi xảy ra khi đăng nhập.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto mt-10">
      <div className="bg-white border rounded-lg p-6 shadow-sm">
        <h2 className="text-xl font-semibold mb-4 text-blue-600">Đăng nhập</h2>

        <form onSubmit={handleLogin} className="space-y-3">
          <div>
            <label className="block text-sm text-gray-600">Email</label>
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              required
              className="w-full mt-1 p-2 border rounded focus:ring-2 focus:ring-blue-500 outline-none"
              placeholder="Nhập email..."
            />
          </div>

          <div>
            <label className="block text-sm text-gray-600">Mật khẩu</label>
            <input
              type="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              required
              className="w-full mt-1 p-2 border rounded focus:ring-2 focus:ring-blue-500 outline-none"
              placeholder="Nhập mật khẩu..."
            />
          </div>

          <div className="flex items-center justify-between mt-4">
            <button
              type="submit"
              disabled={loading}
              className={`px-4 py-2 rounded text-white transition ${
                loading
                  ? "bg-blue-400 cursor-not-allowed"
                  : "bg-blue-600 hover:bg-blue-700 active:scale-95"
              }`}
            >
              {loading ? "Đang xử lý..." : "Đăng nhập"}
            </button>

            <a href="/register" className="text-sm text-blue-600 hover:underline">
              Tạo tài khoản
            </a>
          </div>
        </form>

        {message && (
          <p className="mt-3 text-center text-sm text-gray-700 bg-gray-50 py-2 rounded">
            {message}
          </p>
        )}
      </div>
    </div>
  );
}
