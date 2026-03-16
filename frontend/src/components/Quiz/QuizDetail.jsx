import { useEffect, useState } from "react";
import axios from "axios";
import { useParams, useNavigate } from "react-router-dom";
import QuizDetailSidebar from "./QuizDetailSidebar";

export default function QuizDetail() {
  const { id, quizzesId , moduleId} = useParams();
  const [quiz, setQuiz] = useState(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [timeLeft, setTimeLeft] = useState(null);

  const student = JSON.parse(localStorage.getItem("user"));
  const navigate = useNavigate();

  useEffect(() => {
    fetchQuiz();
  }, []);

  const fetchQuiz = async () => {
    try {
      const res = await axios.get(`http://localhost:5002/api/quizzes/${quizzesId}`);
      setQuiz(res.data);

      setTimeLeft(res.data.timeLimit *60);
    } catch (err) {
      alert(" Lỗi tải quiz: " + err.message);
    }
  };


  useEffect(() => {
    if (timeLeft === null) return;

    if (timeLeft <= 0) {
      handleSubmit(true); // 
      return;
    }

    const interval = setInterval(() => {
      setTimeLeft((prev) => prev - 1);
    }, 1000);

    return () => clearInterval(interval);
  }, [timeLeft]);

  const formatTime = (sec) => {
    const m = Math.floor(sec / 60).toString().padStart(2, "0");
    const s = (sec % 60).toString().padStart(2, "0");
    return `${m}:${s}`;
  };

  const handleSelectAnswer = (questionId, option) => {
    setAnswers((prev) => ({ ...prev, [questionId]: option }));
  };

  const handleResetAnswer = () => {
    const currentQuestionId = quiz.questions[currentIndex]._id;
    setAnswers((prev) => {
      const newAnswers = { ...prev };
      delete newAnswers[currentQuestionId];
      return newAnswers;
    });
  };

  const handleNext = () => {
    if (currentIndex < quiz.questions.length - 1) setCurrentIndex(currentIndex + 1);
  };

  const handlePrev = () => {
    if (currentIndex > 0) setCurrentIndex(currentIndex - 1);
  };

  const handleSubmit = async (isAutoSubmit = false) => {
    if (submitting) return;
    setSubmitting(true);

    const formatted = Object.keys(answers).map((qid) => ({
      questionId: qid,
      selectedAnswer: answers[qid],
    }));

    try {
      const res = await axios.post("http://localhost:5002/api/submission/submit", {
        quizId: quizzesId,
        studentId: student._id,
        answers: formatted,
      });

      const submission = res.data.submission;

      alert(isAutoSubmit
        ? " Hết giờ! Bài đã được nộp tự động."
        : " Bài đã được nộp thành công!");
      setTimeLeft(0);
      navigate(`/course/${submission.quiz.module.course}/module/${submission.quiz.module._id}/quizzes/${submission.quiz._id}/submission/${submission._id}`);
    } catch (err) {
      alert("❌ Lỗi khi nộp bài: " + err.message);
    }
  };

  if (!quiz) return <div>Đang tải...</div>;

  const currentQuestion = quiz.questions[currentIndex];

  return (
    <div className="flex gap-6 p-6 mb-40">
      <div className="flex-1 ml-35">
        <button
          onClick={() => navigate(`/course/${id}/module/${moduleId}/quizzes/${quizzesId}/overview`)}
          className="mb-4 text-blue-600 hover:text-blue-800 font-semibold"
        >
          ← Quay lại
        </button>
        {quiz.timeLimit > 0 && (
          <div className="text-right text-sms font-bold text-red-600 mb-4">
            Thời gian còn lại: {formatTime(timeLeft)}
          </div>
        )}

        <h2 className="text-2xl font-bold text-yellow-600">{quiz.title}</h2>

        <div className="mt-7 p-4 rounded-xl" style={{ backgroundColor: "#E7F3F5" }}>
          <p className="font-semibold mb-4">
            Câu {currentIndex + 1}: {currentQuestion.questionText}
          </p>

          <div className="space-y-2">
            {currentQuestion.options.map((opt, idx) => (
              <label key={idx} className="flex items-center gap-2 cursor-pointer">
                <input
                  type="radio"
                  name={currentQuestion._id}
                  value={idx}
                  checked={answers[currentQuestion._id] === idx}
                  onChange={() => handleSelectAnswer(currentQuestion._id, idx)}
                />
                <span>{opt}</span>
              </label>
            ))}

            {answers.hasOwnProperty(currentQuestion._id) && (
              <span
                onClick={handleResetAnswer}
                className="text-blue-600 cursor-pointer text-sm hover:underline mt-2 block"
              >
                Xóa đáp án
              </span>
            )}
          </div>
        </div>

        <div className="mt-6 flex justify-between">
          <button
            disabled={currentIndex === 0}
            onClick={handlePrev}
            className="px-4 py-2 bg-gray-200 rounded hover:bg-gray-300"
          >
            Câu trước
          </button>

          {currentIndex < quiz.questions.length - 1 ? (
            <button
              onClick={handleNext}
              className="px-4 py-2 bg-blue-700 text-white rounded hover:bg-blue-800"
            >
              Câu tiếp
            </button>
          ) : (
            <button
              onClick={() => handleSubmit(false)}
              disabled={submitting}
              className="px-4 py-2 bg-blue-700 text-white rounded hover:bg-blue-800"
            >
              {submitting ? "Đang nộp..." : "Nộp bài"}
            </button>
          )}
        </div>
      </div>

      <QuizDetailSidebar
        questions={quiz.questions}
        selected={currentIndex}
        answers={answers}
        onSelect={setCurrentIndex}
      />
    </div>
  );
}
