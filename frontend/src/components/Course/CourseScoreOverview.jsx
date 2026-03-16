import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";

export default function CourseScoreOverview() {
  const { id, studentId } = useParams(); 
  const navigate = useNavigate();
  const [submissions, setSubmissions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchScores();
  }, [id, studentId]);

  const fetchScores = async () => {
    try {
      // Lấy tất cả submission của student
      const res = await axios.get(`http://localhost:5002/api/submission/student/${studentId}`);
      const allSubs = res.data;

      // Lọc chỉ quiz thuộc course hiện tại
      const courseSubs = allSubs.filter(s => s.quiz?.module?.course === id);

      // Lấy điểm cao nhất cho mỗi quiz
      const maxScoreMap = {};
      courseSubs.forEach(s => {
        const quizId = s.quiz._id;
        if (!maxScoreMap[quizId] || s.score > maxScoreMap[quizId].score) {
          maxScoreMap[quizId] = s;
        }
      });

      setSubmissions(Object.values(maxScoreMap));
    } catch (err) {
      console.error("Fetch scores error:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleViewSubmission = (submission) => {
  navigate(
    `/course/${id}/module/${submission.quiz.module._id}/quizzes/${submission.quiz._id}/submission/${submission._id}`
  );
};
  if (loading) return <div>Đang tải...</div>;

  return (
    <div className="max-w-6xl mx-auto p-6 space-y-6">
      <button
        onClick={() => navigate(-1)}
        className="mb-4 text-blue-600 hover:text-blue-800 font-semibold"
      >
        ← Quay lại
      </button>

      <h1 className="text-3xl font-bold text-blue-600 mb-4">Điểm học viên</h1>

      {submissions.length === 0 ? (
        <p className="text-gray-500">Chưa có điểm nào.</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full border-collapse min-w-[800px]">
            <thead className="bg-gray-100">
              <tr>
                <th className="py-2 px-3">Các bài Quiz đã làm</th>
                <th className="py-2 px-3">Điểm cao nhất /10</th>
              
              </tr>
            </thead>
            <tbody>
              {submissions.map(s => (
                <tr key={s._id} className="hover:bg-gray-50 text-center">
                  <td className="py-2 px-3">{s.quiz?.title || "Không có tên"}</td>
                  <td className="py-2 px-3">{s.score}</td>
                 
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
