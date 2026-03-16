import { useEffect, useState } from "react";
import axios from "axios";
import { Search, Trash2, Users, GraduationCap, ChevronLeft, ChevronRight } from "lucide-react";
import AvatarDisplay from "../MainContent/AvatarDisplay";

export default function AdminManageUser() {
  const [activeTab, setActiveTab] = useState("student");
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState("");
  const [currentPage, setCurrentPage] = useState(1);

  const USERS_PER_PAGE = 12;

  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(null);
  const [showResetModal, setShowResetModal] = useState(null);

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    role: "student",
    password: ""
  });

  const fetchUsers = () => {
    axios
      .get(`http://localhost:5002/api/users/admin/users?role=${activeTab}`)
      .then((res) => setUsers(res.data))
      .catch((err) => console.error(err));
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Bạn chắc chắn muốn xóa người dùng này?")) return;
    try {
      await axios.delete(`http://localhost:5002/api/users/admin/users/${id}`);
      setUsers((prev) => prev.filter((u) => u._id !== id));
    } catch (err) {
      alert("Lỗi khi xóa người dùng!");
    }
  };

  const handleCreateUser = async () => {
    try {
      await axios.post("http://localhost:5002/api/users/admin/users", formData);
      setShowCreateModal(false);
      fetchUsers();
      alert("Tạo người dùng thành công!");
    } catch (err) {
      alert("Lỗi khi tạo user!");
    }
  };

  const handleUpdateUser = async () => {
    try {
      await axios.put(
        `http://localhost:5002/api/users/admin/users/${showEditModal._id}`,
        { name: formData.name, email: formData.email, role: formData.role }
      );
      setShowEditModal(null);
      fetchUsers();
      alert("Cập nhật thành công!");
    } catch (err) {
      alert("Lỗi cập nhật user!");
    }
  };

  const handleResetPassword = async () => {
    try {
      await axios.put(`http://localhost:5002/api/users/admin/users/${showResetModal._id}/reset-password`, {
        newPassword: formData.password
      })
      setShowResetModal(null);
      alert("Đặt lại mật khẩu thành công!");
    } catch (err) {
      alert("Lỗi reset password!");
    }
  };

  useEffect(() => {
    fetchUsers();
  }, [activeTab]);

  const filteredUsers = users.filter(
    (u) =>
      u.name.toLowerCase().includes(search.toLowerCase()) ||
      u.email.toLowerCase().includes(search.toLowerCase())
  );

  const totalPages = Math.ceil(filteredUsers.length / USERS_PER_PAGE);
  const startIndex = (currentPage - 1) * USERS_PER_PAGE;
  const currentUsers = filteredUsers.slice(startIndex, startIndex + USERS_PER_PAGE);

  return (
    <div className="p-6 bg-white rounded-xl shadow-md">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-semibold text-blue-600 flex items-center gap-2">
          <Users size={26} /> Quản lý người dùng
        </h2>

        <div className="relative">
          <Search className="absolute left-2 top-2.5 text-gray-400" size={18} />
          <input
            type="text"
            placeholder="Tìm kiếm theo tên hoặc email..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="border border-gray-300 pl-8 pr-3 py-2 rounded-lg w-72 text-sm focus:ring-2 focus:ring-blue-400"
          />
        </div>

        <button
          onClick={() => {
            setFormData({ name: "", email: "", role: "student", password: "" });
            setShowCreateModal(true);
          }}
          className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm hover:bg-blue-700"
        >
          + Tạo người dùng
        </button>
      </div>

      <div className="flex mb-6 border-b">
        <button
          onClick={() => {
            setActiveTab("student");
            setCurrentPage(1);
          }}
          className={`px-5 py-2 text-sm font-medium border-b-2 transition ${activeTab === "student" ? "border-blue-600 text-blue-600" : "border-transparent text-gray-600 hover:text-blue-600"
            }`}
        >
          Học viên
        </button>

        <button
          onClick={() => {
            setActiveTab("teacher");
            setCurrentPage(1);
          }}
          className={`px-5 py-2 text-sm font-medium border-b-2 transition ${activeTab === "teacher" ? "border-blue-600 text-blue-600" : "border-transparent text-gray-600 hover:text-blue-600"
            }`}
        >
          Giảng viên
        </button>
      </div>

      {currentUsers.length === 0 ? (
        <p className="text-gray-500 italic">Không có người dùng nào.</p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {currentUsers.map((u) => (
            <div key={u._id} className="bg-white border border-gray-200 rounded-xl p-4 shadow-sm hover:shadow-md transition">
              <div className="flex items-center gap-3">
                {u.avatar ? (
                  <img src={u.avatar} className="w-14 h-14 rounded-full object-cover border" />
                ) : (
                  <AvatarDisplay user={u} size={56} />
                )}

                <div>
                  <p className="font-semibold text-gray-800">{u.name}</p>
                  <p className="text-sm text-gray-500">{u.email}</p>
                  <p className="text-xs text-blue-600 mt-1 flex items-center gap-1">
                    {u.role === "teacher" ? <><GraduationCap size={14} /> Giảng viên</> : <><Users size={14} /> Học viên</>}
                  </p>
                </div>
              </div>

              <div className="flex justify-end mt-4 gap-3">
                <button
                  onClick={() => {
                    setShowEditModal(u);
                    setFormData({ name: u.name, email: u.email, role: u.role });
                  }}
                  className="text-blue-600 hover:text-blue-800 text-sm"
                >
                  Sửa
                </button>

                <button
                  onClick={() => {
                    setShowResetModal(u);
                    setFormData({ password: "" });
                  }}
                  className="text-yellow-600 hover:text-yellow-800 text-sm"
                >
                  Reset mật khẩu
                </button>

                <button
                  onClick={() => handleDelete(u._id)}
                  className="text-red-500 hover:text-red-700 flex items-center gap-1 text-sm"
                >
                  <Trash2 size={16} /> Xóa
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {totalPages > 1 && (
        <div className="flex justify-center items-center gap-4 mt-6">
          <button
            onClick={() => currentPage > 1 && setCurrentPage(currentPage - 1)}
            className={`px-3 py-1 border rounded-lg ${currentPage === 1 ? "bg-gray-200 text-gray-400" : "bg-white hover:bg-gray-100"}`}
          >
            <ChevronLeft size={24} />
          </button>

          <span className="font-medium text-gray-700">Trang {currentPage}/{totalPages}</span>

          <button
            onClick={() => currentPage < totalPages && setCurrentPage(currentPage + 1)}
            className={`px-3 py-1 border rounded-lg ${currentPage === totalPages ? "bg-gray-200 text-gray-400" : "bg-white hover:bg-gray-100"}`}
          >
            <ChevronRight size={24} />
          </button>
        </div>
      )}

      {showCreateModal && (
        <div className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center">
          <div className="bg-white p-6 rounded-xl shadow-lg w-96">
            <h3 className="text-xl font-semibold mb-3">Tạo người dùng</h3>

            <input
              type="text"
              placeholder="Tên"
              className="border w-full px-3 py-2 rounded-lg mb-3"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            />


            <input
              type="email"
              placeholder="Email"
              className="border w-full px-3 py-2 rounded-lg mb-3"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
            />

            <select
              className="border w-full px-3 py-2 rounded-lg mb-3"
              value={formData.role}
              onChange={(e) => setFormData({ ...formData, role: e.target.value })}
            >
              <option value="student">Học viên</option>
              <option value="teacher">Giảng viên</option>
            </select>

            <input
              type="password"
              placeholder="Mật khẩu"
              className="border w-full px-3 py-2 rounded-lg mb-3"
              value={formData.password}
              onChange={(e) => setFormData({ ...formData, password: e.target.value })}
            />

            <div className="flex justify-end gap-3 mt-4">
              <button
                onClick={() => setShowCreateModal(false)}
                className="px-4 py-2 bg-gray-200 rounded-lg hover:bg-gray-300"
              >
                Hủy
              </button>

              <button
                onClick={handleCreateUser}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
              >
                Tạo
              </button>
            </div>
          </div>
        </div>
      )}

     
      {showEditModal && (
        <div className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center">
          <div className="bg-white p-6 rounded-xl shadow-lg w-96">
            <h3 className="text-xl font-semibold mb-3">Chỉnh sửa người dùng</h3>

            <input
              type="text"
              placeholder="Tên"
              className="border w-full px-3 py-2 rounded-lg mb-3"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            />

            <input
              type="email"
              placeholder="Email"
              className="border w-full px-3 py-2 rounded-lg mb-3"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
            />

            <select
              className="border w-full px-3 py-2 rounded-lg mb-3"
              value={formData.role}
              onChange={(e) => setFormData({ ...formData, role: e.target.value })}
            >
              <option value="student">Học viên</option>
              <option value="teacher">Giảng viên</option>
            </select>

            <div className="flex justify-end gap-3 mt-4">
              <button
                onClick={() => setShowEditModal(null)}
                className="px-4 py-2 bg-gray-200 rounded-lg hover:bg-gray-300"
              >
                Hủy
              </button>

              <button
                onClick={handleUpdateUser}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
              >
                Lưu
              </button>
            </div>
          </div>
        </div>
      )}

     
      {showResetModal && (
        <div className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center">
          <div className="bg-white p-6 rounded-xl shadow-lg w-96">
            <h3 className="text-xl font-semibold mb-3">Đặt lại mật khẩu</h3>

            <input
              type="password"
              placeholder="Mật khẩu mới"
              className="border w-full px-3 py-2 rounded-lg mb-3"
              value={formData.password}
              onChange={(e) => setFormData({ ...formData, password: e.target.value })}
            />

            <div className="flex justify-end gap-3 mt-4">
              <button
                onClick={() => setShowResetModal(null)}
                className="px-4 py-2 bg-gray-200 rounded-lg hover:bg-gray-300"
              >
                Hủy
              </button>

              <button
                onClick={handleResetPassword}
                className="px-4 py-2 bg-yellow-600 text-white rounded-lg hover:bg-yellow-700"
              >
                Xác nhận
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
