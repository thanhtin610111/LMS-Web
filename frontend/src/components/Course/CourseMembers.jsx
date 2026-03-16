import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";

export default function CourseMembers() {
  const { id } = useParams(); // courseId
  const navigate = useNavigate();
  const [members, setMembers] = useState([]);

  const fetchMembers = () => {
    axios
      .get(`http://localhost:5002/api/enrollments?course=${id}`)
      .then((res) => setMembers(res.data))
      .catch((err) => console.error("Fetch members error:", err));
  };

  useEffect(() => {
    fetchMembers();
  }, [id]);

  const handleRemove = async (enrollmentId) => {
    if (window.confirm("Bạn có chắc muốn xóa học viên này khỏi khóa học?")) {
      try {
        await axios.delete(`http://localhost:5002/api/enrollments/${enrollmentId}`);
        fetchMembers();
      } catch (error) {
        console.error("Remove error:", error);
      }
    }
  };

  const handleViewScore = (studentId) => {
    navigate(`/course/${id}/student/${studentId}/score`);
  };

  return (
    <div className="max-w-6xl mx-auto px-4 mt-6 mb-20">
      <div className="bg-white shadow-md rounded-2xl p-6 border border-gray-100">

        <h3 className="text-2xl font-bold mb-6 text-blue-700">
          Thành viên khóa học
        </h3>

        {members.length === 0 ? (
          <p className="text-gray-500">Chưa có học viên nào đăng ký.</p>
        ) : (
          <table className="w-full border text-sm">
            <thead className="bg-gray-100">
              <tr>
                <th className="p-2 w-10">STT</th>
                <th className="p-2">Tên học viên</th>
                <th className="p-2">Email</th>
                <th className="p-2 w-32">Điểm</th>
                <th className="p-2 w-32">Chức năng</th>
              </tr>
            </thead>

            <tbody>
              {members.map((m, i) => (
                <tr key={m._id} className="text-center hover:bg-blue-50 transition">
                  <td className="p-2">{i + 1}</td>

                  <td className="p-2">{m.student?.name || "Không có tên"}</td>

                  <td className="p-2">{m.student?.email}</td>

                  {/* Nút xem điểm */}
                  <td className="p-2">
                    <button
                      onClick={() => handleViewScore(m.student?._id)}
                      className="text-blue-600 hover:underline"
                    >
                      Xem điểm
                    </button>
                  </td>

                  <td className="p-2">
                    <button
                      className="text-red-600 font-semibold hover:underline"
                      onClick={() => handleRemove(m._id)}
                    >
                      Xóa khỏi lớp
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}

      </div>
    </div>
  );
}
