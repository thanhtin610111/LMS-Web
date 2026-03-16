import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import axios from "axios";

export default function QuizOverview() {
  const { id, quizzesId } = useParams();
  const navigate = useNavigate();
  const [quiz, setQuiz] = useState(null);
  const [submissions, setSubmissions] = useState([]);
  const [maxScore, setMaxScore] = useState(null);

  const student = JSON.parse(localStorage.getItem("user"));

  useEffect(() => {
    fetchQuiz();
    fetchSubmissions();
  }, []);

  const fetchQuiz = async () => {
    try {
      const res = await axios.get(`http://localhost:5002/api/quizzes/${quizzesId}`);
      setQuiz(res.data);
    } catch (err) {
      console.error("❌ Lỗi tải quiz:", err);
    }
  };

  const fetchSubmissions = async () => {
    try {
      const res = await axios.get(
        `http://localhost:5002/api/submission/student/${student._id}`
      );
      const quizSubmissions = res.data.filter((s) => s.quiz && s.quiz._id === quizzesId);
      setSubmissions(quizSubmissions);

      if (quizSubmissions.length > 0) {
        // sửa từ s.result.score => s.score
        const highest = Math.max(...quizSubmissions.map((s) => s.score));
        setMaxScore(highest);
      }
    } catch (err) {
      console.error("❌ Lỗi tải lịch sử làm bài:", err);
    }
  };


  const handleStartQuiz = () => {
    navigate(
      `/course/${id}/module/${quiz.module._id}/quizzes/${quizzesId}`
    );
  };

  const handleViewSubmission = (submissionId) => {
    navigate(
      `/course/${id}/module/${quiz.module._id}/quizzes/${quizzesId}/submission/${submissionId}`
    );
  };

  if (!quiz) return <div>Đang tải...</div>;

  return (
    <div className="max-w-6xl mx-auto p-6 space-y-6">
      <button
        onClick={() => navigate(`/course/${id}`)}
        className="mb-4 text-blue-600 hover:text-blue-800 font-semibold"
      >
        ← Quay lại
      </button>
      <h1 className="text-3xl font-bold text-yellow-600">{quiz.title}</h1>

      <button
        onClick={handleStartQuiz}
        className="px-5 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 "
      >
        Thực hiện làm bài
      </button>

      {quiz.timeLimit && (
        <p className="font-semibold">
          Thời gian làm bài: {quiz.timeLimit} phút
        </p>
      )}
      <p >
        Cách chấm điểm: Lần cao nhất


      </p>
      {/* Lịch sử làm bài */}
      <h2 className="font-semibold mb-5 mt-5 text-blue-600  text-3xl">Tổng quan các lần làm bài trước của bạn</h2>
      {submissions.length === 0 ? (
        <p className="text-gray-500">Chưa có lịch sử làm bài.</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full border-collapse  min-w-[800px]">
            <thead className="bg-gray-100">
              <tr>
                <th className="py-2 px-3 ">Làm lại</th>
                <th className="py-2 px-3 ">Trạng thái</th>
                <th className="py-2 px-3 ">Điểm / 10</th>
                <th className="py-2 px-3 ">Xem lại</th>
              </tr>
            </thead>
            <tbody>
              {submissions.map((s, index) => (
                <tr key={s._id} className="hover:bg-gray-50">
                  <td className="py-2 px-3  text-center">{index + 1}</td>
                  <td className="py-2 px-3 text-center">
                    Đã xong
                    <br />
                    <span className="text-gray-500 text-sm text-center">
                      Đã nộp {new Date(s.submittedAt).toLocaleString()}
                    </span>
                  </td>
                  <td className="py-2 px-3  text-center">{s.score}</td>
                  <td className="py-2 px-3  text-center">
                    <button
                      onClick={() => handleViewSubmission(s._id)}
                      className="text-blue-600 hover:underline"
                    >
                      Xem lại
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {maxScore !== null && (
        <div className="p-4  rounded text-center">
          <p className="font-semibold text-2xl">
            Điểm tổng kết của bạn là {maxScore}/10
          </p>
        </div>
      )}
    </div>

  );
}
