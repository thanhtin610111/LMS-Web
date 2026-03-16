import { useEffect, useState } from "react";
import axios from "axios";
import { useParams, useNavigate } from "react-router-dom";
import { Upload, Save, ArrowLeft } from "lucide-react";

export default function AdminEditCourse() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [course, setCourse] = useState(null);
  const [teachers, setTeachers] = useState([]);
  const [majors, setMajors] = useState([]);

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [teacher, setTeacher] = useState("");
  const [major, setMajor] = useState("");
  const [thumbnailPreview, setThumbnailPreview] = useState("");
  const [thumbnailFile, setThumbnailFile] = useState(null);


  useEffect(() => {
    fetchCourse();
    fetchTeachers();
    fetchMajors();
  }, []);

  const fetchCourse = async () => {
    try {
      const res = await axios.get(`http://localhost:5002/api/courses/${id}`);
      const c = res.data;

      setCourse(c);
      setTitle(c.title);
      setDescription(c.description);
      setTeacher(c.teacher?._id || "");
      setMajor(c.major?._id || "");
      setThumbnailPreview(c.thumbnail);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchTeachers = async () => {
    const res = await axios.get("http://localhost:5002/api/users?role=teacher");
    setTeachers(res.data);
  };

  const fetchMajors = async () => {
    const res = await axios.get("http://localhost:5002/api/majors");
    setMajors(res.data);
  };

  const handleThumbnailChange = (e) => {
    const file = e.target.files[0];
    setThumbnailFile(file);
    if (file) {
      setThumbnailPreview(URL.createObjectURL(file));
    }
  };

  const handleUpdate = async () => {
    if (!title.trim() || !teacher) return alert("Tiêu đề và giáo viên không được trống!");

    try {
      const formData = new FormData();
      formData.append("title", title);
      formData.append("description", description);
      formData.append("teacher", teacher);
      formData.append("major", major);

      if (thumbnailFile) {
        formData.append("thumbnail", thumbnailFile);
      }

      const res = await axios.put(
        `http://localhost:5002/api/courses/${id}`,
        formData,
        { headers: { "Content-Type": "multipart/form-data" } }
      );

      alert("Cập nhật khóa học thành công!");
      navigate(-1);
    } catch (err) {
      console.error(err);
      alert("Lỗi khi cập nhật khóa học!");
    }
  };

  if (!course) return <p className="p-6">Đang tải...</p>;

  return (
    <div className="p-6 max-w-2xl mx-auto bg-white shadow-md rounded-xl">
      <button
        onClick={() => navigate(-1)}
        className="flex items-center gap-1 text-gray-600 mb-4 hover:text-black"
      >
        <ArrowLeft size={18} /> Quay lại
      </button>

      <h2 className="text-2xl font-semibold text-blue-600 mb-4">
        Cập nhật khóa học
      </h2>

      {/* Title */}
      <label className="block font-medium mb-1">Tên khóa học</label>
      <input
        className="w-full border px-3 py-2 rounded mb-4"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
      />

      {/* Description */}
      <label className="block font-medium mb-1">Mô tả</label>
      <textarea
        className="w-full border px-3 py-2 rounded mb-4 h-28"
        value={description}
        onChange={(e) => setDescription(e.target.value)}
      />

      {/* Teacher */}
      <label className="block font-medium mb-1">Giảng viên</label>
      

      {/* Major */}
      <label className="block font-medium mb-1">Ngành học</label>
      <select
        className="w-full border px-3 py-2 rounded mb-4"
        value={major}
        onChange={(e) => setMajor(e.target.value)}
      >
        <option value="">-- Không chọn --</option>
        {majors.map((m) => (
          <option key={m._id} value={m._id}>{m.name}</option>
        ))}
      </select>

      {/* Thumbnail */}
      <label className="block font-medium mb-1">Thumbnail</label>

      {thumbnailPreview && (
        <img
          src={thumbnailPreview}
          className="w-40 h-40 object-cover rounded mb-3 border"
        />
      )}

      <div className="flex items-center gap-2">
        <input type="file" onChange={handleThumbnailChange} />
      </div>

      <button
        onClick={handleUpdate}
        className="mt-4 w-full bg-blue-600 text-white py-2 rounded-lg flex items-center justify-center gap-2 hover:bg-blue-700"
      >
        <Save size={18} /> Lưu thay đổi
      </button>
    </div>
  );
}
