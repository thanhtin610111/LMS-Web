import { useEffect, useState } from "react";
import axios from "axios";
import AvatarDisplay from "../MainContent/AvatarDisplay";
 import AIChatbot from "../AIChatbot/AIChatbot";
export default function ProfileSettings() {
  const [user, setUser] = useState(null);
  const [editData, setEditData] = useState({ name: "", bio: "" });
  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [changingPassword, setChangingPassword] = useState(false);
  const [passwordData, setPasswordData] = useState({
    oldPassword: "",
    newPassword: "",
  });

  const userId = localStorage.getItem("userId");

  // 🧠 Lấy dữ liệu user khi vào trang
  useEffect(() => {
    axios
      .get(`http://localhost:5002/api/users/profile/${userId}`)
      .then((res) => {
        setUser(res.data);
        setEditData({
          name: res.data.name,
          bio: res.data.bio || "",
        });
      })
      .catch((err) => console.error("Fetch user error:", err));
  }, [userId]);

  // 📸 Preview ảnh khi người dùng chọn file
  const handleFileChange = (e) => {
    const file = e.target.files[0];
    setSelectedFile(file);
    if (file) {
      const preview = URL.createObjectURL(file);
      setPreviewUrl(preview);
    }
  };

  // 🚀 Upload avatar lên server
  const handleUploadAvatar = async () => {
    if (!selectedFile) return alert("Vui lòng chọn ảnh!");

    const formData = new FormData();
    formData.append("avatar", selectedFile);

    try {
      setUploading(true);
      const res = await axios.post(
        `http://localhost:5002/api/users/upload-avatar/${userId}`,
        formData,
        { headers: { "Content-Type": "multipart/form-data" } }
      );

      alert(res.data.message);

      // ✅ Cập nhật avatar mới
      setUser(res.data.user);
      localStorage.setItem("user", JSON.stringify(res.data.user));
      window.location.reload();

      setPreviewUrl(null);
      setSelectedFile(null);
    } catch (err) {
      console.error("Upload error:", err);
      alert("Lỗi khi tải ảnh lên!");
    } finally {
      setUploading(false);
    }
  };

  // 🗑️ Xóa avatar
  const handleDeleteAvatar = async () => {
    if (!window.confirm("Bạn có chắc muốn xóa avatar không?")) return;

    try {
      const res = await axios.delete(
        `http://localhost:5002/api/users/avatar/${userId}`
      );

      alert(res.data.message);
      setUser(res.data.user);
      localStorage.setItem("user", JSON.stringify(res.data.user));
      window.location.reload();

    } catch (err) {
      console.error("Delete avatar error:", err);
      alert("Lỗi khi xóa avatar!");
    }
  };

  // ✏️ Cập nhật thông tin cá nhân
  const handleUpdateInfo = async () => {
    try {
      const res = await axios.put("http://localhost:5002/api/users/update", {
        id: userId,
        ...editData,
      });
      alert(res.data.message);
      setUser(res.data.user);
      localStorage.setItem("user", JSON.stringify(res.data.user));
    } catch (err) {
      console.error("Update info error:", err);
      alert("Lỗi khi cập nhật thông tin!");
    }
  };

  // 🔐 Đổi mật khẩu
  const handleChangePassword = async () => {
    if (!passwordData.oldPassword || !passwordData.newPassword)
      return alert("Vui lòng nhập đầy đủ mật khẩu.");
    if (passwordData.newPassword.length < 6)
      return alert("Mật khẩu mới phải có ít nhất 6 ký tự.");

    try {
      setChangingPassword(true);
      const res = await axios.put(
        "http://localhost:5002/api/users/change-password",
        { id: userId, ...passwordData }
      );
      alert(res.data.message || "Đổi mật khẩu thành công!");
      setPasswordData({ oldPassword: "", newPassword: "" });
    } catch (err) {
      console.error("Change password error:", err);
      const msg = err.response?.data?.message || "Lỗi khi đổi mật khẩu!";
      alert(msg);
    } finally {
      setChangingPassword(false);
    }
  };

  if (!user) return <p className="text-center mt-10">Đang tải dữ liệu...</p>;

  return (
    <div className="max-w-3xl mx-auto p-6 bg-white rounded-2xl shadow-md space-y-8 mt-10">
      <div className="flex items-center space-x-4">
        {previewUrl ? (
          <img
            src={previewUrl}
            alt="Xem trước"
            className="w-24 h-24 rounded-full object-cover border"
          />
        ) : (
          <AvatarDisplay user={user} size={96} />
        )}

        <div>
          <h2 className="text-2xl font-semibold text-blue-600">{user.name}</h2>
          <p className="text-gray-600 capitalize">
            {" "}
            {user.role === "student"
              ? "Học sinh / Sinh viên"
              : user.role === "teacher"
                ? "Giảng viên"
                : "Quản trị viên"}
          </p>
          <p className="text-gray-500 text-sm">
            Tham gia: {new Date(user.createdAt).toLocaleDateString()}
          </p>
        </div>
      </div>

      <div className="border-t pt-5">
        <h3 className="font-semibold text-lg text-gray-700 mb-3">
           Ảnh đại diện
        </h3>

        <label
          className="relative flex flex-col items-center justify-center w-48 h-48 border-2 border-dashed border-gray-300 rounded-xl cursor-pointer hover:border-blue-400 overflow-hidden transition"
        >
          {/*hiển thị ảnh mới */}
          {previewUrl ? (
            <img
              src={previewUrl}
              alt="Ảnh mới"
              className="absolute inset-0 w-full h-full object-cover"
            />
          ) : user.avatar ? (
            /* Nếu đã có avatar từ trước → hiển thị ảnh đó */
            <img
              src={user.avatar}
              alt="Avatar hiện tại"
              className="absolute inset-0 w-full h-full object-cover"
            />
          ) : (
            <div className="flex flex-col items-center justify-center text-gray-400">
              
              <span className="text-sm">Nhấn để chọn ảnh</span>
            </div>
          )}

          <div className="absolute inset-0 bg-black bg-opacity-20 opacity-0 hover:opacity-100 transition flex items-center justify-center text-white text-sm">
            Đổi ảnh
          </div>
          <input
            type="file"
            accept="image/*"
            onChange={handleFileChange}
            className="hidden"
          />
        </label>


        <div className="flex space-x-3 mt-5">
          <button
            onClick={handleUploadAvatar}
            disabled={uploading}
            className={`px-4 py-2 rounded text-white ${uploading
              ? "bg-blue-400 cursor-not-allowed"
              : "bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700"
              }`}
          >
            {uploading ? "Đang tải..." : "Tải lên avatar"}
          </button>

          {/*  Nút xóa avatar */}
          {user.avatar && (
            <button
              onClick={handleDeleteAvatar}
              className="px-4 py-2 rounded text-white bg-red-500 hover:bg-red-600"
            >
              Xóa avatar
            </button>
          )}
        </div>
      </div>

      <div className="border-t pt-5">
        <h3 className="font-semibold text-lg text-gray-700 mb-3">
           Cập nhật thông tin cá nhân
        </h3>
        <input
          type="text"
          placeholder="Tên hiển thị"
          value={editData.name}
          onChange={(e) =>
            setEditData({ ...editData, name: e.target.value })
          }
          className="border p-2 rounded w-full mb-3"
        />
        <textarea
          placeholder="Giới thiệu bản thân..."
          value={editData.bio}
          onChange={(e) => setEditData({ ...editData, bio: e.target.value })}
          className="border p-2 rounded w-full mb-3"
        />
        <button
          onClick={handleUpdateInfo}
          className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700"
        >
          Lưu thay đổi
        </button>
      </div>

      <div className="border-t pt-5">
        <h3 className="font-semibold text-lg text-gray-700 mb-3">
           Đổi mật khẩu
        </h3>
        <input
          type="password"
          placeholder="Mật khẩu cũ"
          value={passwordData.oldPassword}
          onChange={(e) =>
            setPasswordData({ ...passwordData, oldPassword: e.target.value })
          }
          className="border p-2 rounded w-full mb-2"
        />
        <input
          type="password"
          placeholder="Mật khẩu mới"
          value={passwordData.newPassword}
          onChange={(e) =>
            setPasswordData({ ...passwordData, newPassword: e.target.value })
          }
          className="border p-2 rounded w-full mb-3"
        />
        <button
          onClick={handleChangePassword}
          disabled={changingPassword}
          className={`px-4 py-2 rounded text-white ${changingPassword
            ? "bg-gray-400 cursor-not-allowed"
            : "bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700"
            }`}
        >
          {changingPassword ? "Đang đổi..." : "Đổi mật khẩu"}
        </button>
      </div>
      <AIChatbot />
    </div>
  );
}
