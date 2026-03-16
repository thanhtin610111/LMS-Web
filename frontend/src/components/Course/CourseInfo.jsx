import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import axios from "axios";
import AIChatbot from "../AIChatbot/AIChatbot";
export default function CourseInfo() {
  const { id } = useParams();
  const [course, setCourse] = useState(null);
  const [editData, setEditData] = useState({ title: "", description: "", major: "" });
  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [loading, setLoading] = useState(false);
  const [removingImage, setRemovingImage] = useState(false);
  const [majors, setMajors] = useState([]);
  const [searchMajor, setSearchMajor] = useState("");

  // Lấy thông tin khóa học
  useEffect(() => {
    axios.get(`http://localhost:5002/api/courses/${id}`)
      .then((res) => {
        setCourse(res.data);
        setEditData({
          title: res.data.title,
          description: res.data.description || "",
          major: res.data.major?._id || "",
        });
      })
      .catch((err) => console.error(err));
  }, [id]);

  //  Lấy danh sách ngành
  useEffect(() => {
    axios.get("http://localhost:5002/api/majors")
      .then((res) => setMajors(res.data))
      .catch((err) => console.error("Fetch majors error:", err));
  }, []);

  const handleUpdateCourse = async () => {
    if (!editData.title.trim()) return alert("Tiêu đề không được để trống!");
    try {
      setLoading(true);
      const formData = new FormData();
      formData.append("title", editData.title);
      formData.append("description", editData.description);
      formData.append("major", editData.major); 
      if (selectedFile) formData.append("thumbnail", selectedFile);

      const res = await axios.put(
        `http://localhost:5002/api/courses/${id}`,
        formData,
        { headers: { "Content-Type": "multipart/form-data" } }
      );

      alert(res.data.message);
      setCourse(res.data.course);
      setPreviewUrl(null);
      setSelectedFile(null);
    } catch (err) {
      console.error(err);
      alert("Lỗi khi cập nhật khóa học!");
    } finally {
      setLoading(false);
    }
  };

  const handleRemoveThumbnail = async () => {
    if (selectedFile || previewUrl) {
      setSelectedFile(null);
      setPreviewUrl(null);
      return;
    }
    if (!course?.thumbnail) return alert("Không có ảnh để xóa!");
    if (window.confirm("Bạn có chắc muốn xóa ảnh thumbnail này?")) {
      try {
        setRemovingImage(true);
        const res = await axios.delete(`http://localhost:5002/api/courses/${id}/thumbnail`);
        alert(res.data.message);
        setCourse((prev) => ({ ...prev, thumbnail: "" }));
      } catch (err) {
        console.error(err);
        alert("Không thể xóa ảnh!");
      } finally {
        setRemovingImage(false);
      }
    }
  };

  if (!course) return <p className="text-center text-gray-500 mt-10">Đang tải...</p>;

  // 🔹 Lọc ngành theo tìm kiếm
  const filteredMajors = majors.filter((m) =>
    m.name.toLowerCase().includes(searchMajor.toLowerCase())
  );

  return (
    <div className="max-w-6xl mx-auto px-4 mt-6">
      <div className="bg-white shadow-md rounded-2xl p-6 border border-gray-100">
        <h3 className="text-2xl font-bold mb-6 text-blue-700">Thông tin khóa học</h3>

        <div className="space-y-5">
          <div>
            <label className="block font-medium mb-1 text-gray-700">Tiêu đề</label>
            <input
              value={editData.title}
              onChange={(e) => setEditData({ ...editData, title: e.target.value })}
              className="border border-gray-300 p-2 rounded-lg w-full focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>


          <div>
            <label className="block font-medium mb-1 text-gray-700">Mô tả</label>
            <textarea
              value={editData.description}
              onChange={(e) => setEditData({ ...editData, description: e.target.value })}
              className="border border-gray-300 p-2 rounded-lg w-full min-h-[100px] focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

      
          <div>
            
            <select
              value={editData.major}
              onChange={(e) => setEditData({ ...editData, major: e.target.value })}
              className="border border-gray-300 p-2 rounded-lg w-full focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">-- Chọn ngành --</option>
              {filteredMajors.map((m) => (
                <option key={m._id} value={m._id}>{m.name}</option>
              ))}
            </select>
          </div>

          {/* Ảnh thumbnail */}
          <div>
            <label className="block font-semibold mb-2 text-gray-700">Ảnh Thumbnail</label>
            <label
              htmlFor="thumbnailUpload"
              className="flex flex-col items-center justify-center w-48 h-32 border-2 border-dashed border-gray-300 rounded-xl cursor-pointer hover:bg-gray-50 transition"
            >
              {previewUrl ? (
                <img src={previewUrl} className="w-full h-full object-cover rounded-xl" />
              ) : course.thumbnail ? (
                <img src={course.thumbnail} className="w-full h-full object-cover rounded-xl" />
              ) : (
                <div className="flex flex-col items-center justify-center text-gray-500">
                  <svg xmlns="http://www.w3.org/2000/svg" className="w-8 h-8 mb-1 text-blue-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V7M16 3l-4-4-4 4M12 3v12" />
                  </svg>
                  <p className="text-xs">Tải ảnh</p>
                </div>
              )}
            </label>
            <input
              id="thumbnailUpload"
              type="file"
              accept="image/*"
              onChange={(e) => {
                const file = e.target.files[0];
                if (file) {
                  setSelectedFile(file);
                  setPreviewUrl(URL.createObjectURL(file));
                }
              }}
              className="hidden"
            />
            {(previewUrl || course.thumbnail) && (
              <div className="flex items-center justify-between mt-2">
                <p className="text-xs text-gray-600 truncate max-w-[70%]">{selectedFile?.name || ""}</p>
                <button onClick={handleRemoveThumbnail} disabled={removingImage} className="text-red-500 hover:text-red-600 text-xs mr-205">
                  {removingImage ? "Đang xóa..." : "✖️ Xóa ảnh"}
                </button>
              </div>
            )}
          </div>


          <div className="pt-2">
            <button
              onClick={handleUpdateCourse}
              disabled={loading}
              className={`mt-3 px-5 py-2 rounded-lg text-white font-medium shadow-md transition ${loading ? "bg-gray-400 cursor-not-allowed" : "bg-green-600 hover:bg-green-700"}`}
            >
              {loading ? "Đang cập nhật..." : " Lưu thay đổi"}
            </button>
          </div>
        </div>
        <AIChatbot />
      </div>
    </div>
  );
}
