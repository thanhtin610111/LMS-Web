  import axios from "axios";
  import { useState, useEffect } from "react";
  import { Users } from "lucide-react";
  import { Link } from "react-router-dom";

  export default function CourseCard({ id, title, teacher, description, thumbnail, major, studentsCount }) {
    const [loading, setLoading] = useState(false);
    const [role, setRole] = useState("");
    const [enrolled, setEnrolled] = useState(false);
    const [currentStudents, setCurrentStudents] = useState(studentsCount || 0);

    useEffect(() => {
      const storedRole = localStorage.getItem("role");
      setRole(storedRole);

      const studentId = localStorage.getItem("userId");
      if (studentId) {
        axios
          .get(`http://localhost:5002/api/enrollments/student/${studentId}`)
          .then((res) => {
            const isEnrolled = res.data.some((e) => e.course._id === id);
            setEnrolled(isEnrolled);
          })
          .catch((err) => console.error(err));
      }
    }, [id]);

    const handleEnrollToggle = async (e) => {
      e.stopPropagation(); 
      e.preventDefault(); 

      const studentId = localStorage.getItem("userId");
      if (!studentId) return;

      setLoading(true);

      try {
        if (!enrolled) {
          await axios.post("http://localhost:5002/api/enrollments", { student: studentId, course: id });
          setEnrolled(true);
          setCurrentStudents((prev) => prev + 1);
        } else {
          const confirmCancel = window.confirm("Bạn có chắc chắn muốn hủy đăng ký khóa học này?");
          if (!confirmCancel) return;

          const res = await axios.get(`http://localhost:5002/api/enrollments/student/${studentId}`);
          const enrollment = res.data.find((e) => e.course._id === id);
          if (enrollment) {
            await axios.delete(`http://localhost:5002/api/enrollments/${enrollment._id}`);
            setEnrolled(false);
            setCurrentStudents((prev) => Math.max(prev - 1, 0));
          }
        }
      } catch (err) {
        console.error(err);
        alert(err.response?.data?.message || "Có lỗi xảy ra!");
      } finally {
        setLoading(false);
      }
    };

    return (
      <Link
        to={`/course/${id}`}
        className="relative bg-white border border-gray-100 rounded-lg shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all duration-300 overflow-hidden w-full block"
      >
        <img src={thumbnail} alt={title} className="w-full h-52 object-cover" />

      
        <div className="absolute top-2 right-2 flex items-center gap-1 bg-white/80 text-xs px-2 py-1 rounded-lg shadow">
          <Users size={14} className="text-blue-600" />
          <span className="text-gray-700">{currentStudents}</span>
        </div>

        <div className="p-4 pb-12">
          <h3 className="text-lg font-semibold text-blue-600 mb-1 truncate">{title}</h3>
   
          {major && <p className="text-sm text-gray-800 mb-1 truncate">Ngành: {major}</p>}
           <p className="text-sm text-gray-800 mb-1 truncate">Giảng viên: {teacher}</p>
          <p className="text-sm text-gray-700 font-medium leading-relaxed line-clamp-2 mb-3">{description}</p>
        </div>

        {role === "student" && (
          <div className="absolute bottom-2 right-2">
            <button
              onClick={handleEnrollToggle}
              disabled={loading}
              className={`px-3 py-1.5 text-xs rounded-md font-semibold transition 
                ${enrolled ? "bg-red-500 text-white hover:bg-red-600" : "bg-green-600 text-white hover:bg-green-500"}`}
            >
              {loading ? "Đang xử lý..." : enrolled ? "Hủy đăng ký" : "Đăng ký"}
            </button>
          </div>
        )}
      </Link>
    );
  }
