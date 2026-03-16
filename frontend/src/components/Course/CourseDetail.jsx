import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";
import { Users} from "lucide-react";
import AIChatbot from "../AIChatbot/AIChatbot";

export default function CourseDetail() {
  const { id } = useParams();
  const [course, setCourse] = useState(null);
  const [modules, setModules] = useState([]);
  const [enrolled, setEnrolled] = useState(false);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);
 
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem("user"));
   const canView = enrolled || (user && user.role === "admin");
  useEffect(() => {
    fetchCourse();
    checkEnrollment();
  }, [id]);

  const fetchCourse = async () => {
    try {
      const res = await axios.get(`http://localhost:5002/api/courses/${id}`);
      setCourse(res.data);

      const modRes = await axios.get(`http://localhost:5002/api/modules/course/${id}`);
      setModules(modRes.data.sort((a, b) => a.order - b.order));
    } catch (err) {
      console.error("❌ Fetch course error:", err);
    } finally {
      setLoading(false);
    }
  };
  const getEnrollmentId = async () => {
    const studentId = localStorage.getItem("userId");
    if (!studentId) return null;

    const res = await axios.get(`http://localhost:5002/api/enrollments/student/${studentId}`);
    const enrollment = res.data.find(e => e.course._id === id);
    return enrollment ? enrollment._id : null;
  };

  const checkEnrollment = async () => {
    const studentId = localStorage.getItem("userId");
    if (!studentId) return;

    try {
      const res = await axios.get(`http://localhost:5002/api/enrollments/student/${studentId}`);
      const isEnrolled = res.data.some((e) => e.course._id === id);
      setEnrolled(isEnrolled);
    } catch (err) {
      console.error("❌ Enrollment check error:", err);
    }
  };


  const toggleEnroll = async () => {
    const studentId = localStorage.getItem("userId");

    if (!studentId) return alert("Vui lòng đăng nhập!");

    try {
      setProcessing(true);

      if (!enrolled) {
       
        await axios.post("http://localhost:5002/api/enrollments", {
          student: studentId,
          course: id
        });
        setEnrolled(true);
       
      } else {
        const enrollmentId = await getEnrollmentId();
        if (!enrollmentId) return alert("Không tìm thấy mã đăng ký!");

        const confirmCancel = window.confirm("Bạn có chắc muốn hủy đăng ký?");
        if (!confirmCancel) return;

        // Hủy đăng ký
        await axios.delete(`http://localhost:5002/api/enrollments/${enrollmentId}`);

        setEnrolled(false);
       

      }

    } catch (err) {
      alert(err.response?.data?.message);
    } finally {
      setProcessing(false);
    }
  };


  if (loading) return <p className="text-center mt-10 text-gray-600">Đang tải...</p>;
  if (!course) return <p className="text-center mt-10 text-gray-600">Không tìm thấy khóa học.</p>;

  return (
    
    <div className="max-w-5xl mx-auto px-4 py-10">
       
      <div className="flex gap-6 p-6 min-h-[100px] h-auto bg-white rounded-2xl shadow-md border border-gray-100 items-center">
        <img
          src={course.thumbnail}
          alt={course.title}
          className="w-100 h-70 object-cover rounded-xl flex-shrink-0"
        />

        <div className="flex flex-col flex-1">
          <h1 className="text-2xl font-bold text-blue-700 mb-2">{course.title}</h1>
          <p className="text-gray-700 mb-3">{course.description}</p>
          <p className="text-sm text-gray-500">Ngành: {course.major?.name}</p>
          <p className="text-sm text-gray-500 font-bold mt-2">Giảng viên: {course.teacher?.name}</p>

          <div className="flex items-center gap-3 mt-3 text-gray-600">
            <Users size={16} />
            <span>{course.studentsCount || 0} học viên</span>
            
          </div>
          
          <div className="mt-5">
            <button
              onClick={toggleEnroll}
              disabled={processing}
              className={`px-6 py-2 rounded-lg text-white font-semibold transition
          ${enrolled ? "bg-red-600 hover:bg-red-700" : "bg-green-600 hover:bg-green-700"}
          ${processing ? "opacity-50 cursor-not-allowed" : ""}
        `}
            >
              {processing ? "Đang xử lý..." : enrolled ? "Hủy đăng ký" : "Đăng ký ngay"}
            </button>
            
          </div>
                
        </div>

      </div>
      {canView ? (
  <div className="bg-white mt-10 ">
    {modules.length === 0 ? (
      <p className="text-gray-500 italic text-center">Chưa có nội dung nào.</p>
    ) : (
      <div className="space-y-6 ">
        {modules.map((mod) => (
          <div key={mod._id} className="border-t border-gray-300 pt-5">
            <h3 className="font-semibold text-3xl text-gray-800 mb-2">
              {mod.title}
            </h3>

            {mod.lessons?.length > 0 && (
              <ul className="ml-4 space-y-1 text-lg">
                {mod.lessons.map((lesson) => (
                  <li key={lesson._id}>
                    <a
                      href={`/course/${id}/module/${mod._id}/lesson/${lesson._id}`}
                      className="flex items-center gap-2 text-blue-600 hover:underline"
                    >
                      ● {lesson.title}
                    </a>
                  </li>
                ))}
              </ul>
            )}

            {mod.scorms?.length > 0 && (
              <ul className="ml-4 mt-2 space-y-1 text-lg">
                {mod.scorms.map((s) => (
                  <li key={s._id}>
                    <a
                      href={s.fileUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-2 text-purple-600 hover:underline"
                    >
                      ● File: {s.title}
                    </a>
                  </li>
                ))}
              </ul>
            )}

            {mod.quizzes?.length > 0 && (
              <ul className="ml-4 mt-2 space-y-1 text-lg">
                {mod.quizzes.map((q) => (
                  <li key={q._id}>
                    <a
                      href={`/course/${id}/module/${mod._id}/quizzes/${q._id}/overview`}
                      className="flex items-center gap-2 text-yellow-600 hover:underline mb-3"
                    >
                      ● {q.title}
                    </a>
                  </li>
                ))}
              </ul>
            )}

          </div>
        ))}
      </div>
    )}
  </div>
) : (
  <div className="bg-white mt-10 p-6 text-center text-gray-600">
    <p>Bạn cần đăng ký để xem nội dung khóa học này.</p>
  </div>
)}


      <AIChatbot />
    </div>
  );
}
