import { useState } from "react";
import axios from "axios"; 

export default function RegisterForm() {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    role: "student",
  });

  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  
  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.id]: e.target.value });
  };

  
  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage("Đang xử lý...");

    try {
      const res = await axios.post("http://localhost:5002/api/users/register", formData, {
        headers: { "Content-Type": "application/json" },
      });

      setMessage(res.data.message || "Đăng ký thành công!");
      console.log("✅ User registered:", res.data);
    } catch (err) {
      console.error("❌ Register error:", err);
      setMessage(err.response?.data?.message || "Có lỗi xảy ra khi đăng ký.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-lg mx-auto bg-white border rounded-lg p-6 shadow-sm mt-8">
      <h2 className="text-2xl font-semibold mb-4 text-center text-blue-600">
        Tạo tài khoản 
      </h2>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-600">Họ và tên</label>
          <input
            id="name"
            value={formData.name}
            onChange={handleChange}
            className="w-full mt-1 p-2 border rounded focus:ring-2 focus:ring-blue-500 outline-none"
            placeholder="Nhập họ tên..."
            required
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-600">Email</label>
          <input
            type="email"  
            id="email"
            value={formData.email}
            onChange={handleChange}
            className="w-full mt-1 p-2 border rounded focus:ring-2 focus:ring-blue-500 outline-none"
           
            required
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-600">Mật khẩu</label>
          <input
            type="password"
            id="password"
            value={formData.password}
            onChange={handleChange}
            className="w-full mt-1 p-2 border rounded focus:ring-2 focus:ring-blue-500 outline-none"
            
            required
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-600">Vai trò</label>
          <select
            id="role"
            value={formData.role}
            onChange={handleChange}
            className="w-full mt-1 p-2 border rounded focus:ring-2 focus:ring-blue-500 outline-none"
          >
            <option value="student">Học sinh</option>
            <option value="teacher">Giáo viên</option>
          </select>
        </div>

        <button
          type="submit"
          disabled={loading}
          className={`w-full py-2 text-white rounded-lg transition ${
            loading
              ? "bg-blue-400 cursor-not-allowed"
              : "bg-blue-600 hover:bg-blue-700 active:scale-95"
          }`}
        >
          {loading ? "Đang đăng ký..." : "Tạo tài khoản"}
        </button>
      </form>

      {message && (
        <p className="mt-4 text-center text-sm text-gray-700 bg-gray-50 py-2 rounded">
          {message}
        </p>
      )}
    </div>
  );
}
