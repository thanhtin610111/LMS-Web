import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";
import SubmissionSidebar from "./SubmissionSidebar";

export default function SubmissionDetail() {
    const { id , moduleId, quizzesId, submissionId } = useParams();
    const navigate = useNavigate();

    const [submission, setSubmission] = useState(null);
    const [quiz, setQuiz] = useState(null);
    const [currentIndex, setCurrentIndex] = useState(0);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchSubmission();
    }, []);

    const fetchSubmission = async () => {
        try {
            const res = await axios.get(`http://localhost:5002/api/submission/${submissionId}`);
            const submissionData = res.data.submission;
            const quizData = res.data.quiz;

            if (!submissionData || !quizData) throw new Error("Submission hoặc quiz không tồn tại.");

            setSubmission(submissionData);
            setQuiz(quizData);
        } catch (err) {
            console.error("❌ Lỗi tải submission:", err);
            alert("❌ Lỗi tải submission: " + (err.response?.data?.message || err.message));
        } finally {
            setLoading(false);
        }
    };

    if (loading) return <div>Đang tải...</div>;
    if (!quiz?.questions?.length) return <div>Không có câu hỏi để hiển thị.</div>;

    const currentQuestion = quiz.questions[currentIndex];
    const studentAnswer = submission.answers?.find(a => a.questionId === currentQuestion?._id);

    return (
        <div className="flex gap-6 p-6 mb-40">

            <div className="flex-1 ml-35">
                <button
                    onClick={() => navigate(`/course/${id}/module/${moduleId}/quizzes/${quizzesId}/overview`)}
                    className="mb-4 text-blue-600 hover:text-blue-800 font-semibold"
                >
                    ← Quay lại 
                </button>
                <h2 className="text-2xl font-bold text-blue-600 mb-4">{quiz.title}</h2>
                <div className="p-4 rounded bg-gray-100">
                    <h2 className="text-xl">
                        Điểm: <strong className="font-bold">{submission?.score ?? 0}</strong> / {submission?.maxScore ?? quiz.questions.length}
                    </h2>
                    <p>
                        Số câu đúng: {submission?.answers?.filter(a => a.isCorrect).length ?? 0} / {quiz.questions.length}
                    </p>
                </div>
                <div className="mt-2 p-4 rounded-xl" style={{ backgroundColor: "#E7F3F5" }}>
                    <p className="font-semibold mb-4">
                        Câu {currentIndex + 1}: {currentQuestion?.questionText ?? "Không có câu hỏi"}
                    </p>

                    <div className="space-y-2">
                        {currentQuestion.options.map((opt, idx) => {
                            const selectedAnswer = studentAnswer?.selectedAnswer ?? null;
                            const isSelected = selectedAnswer === String(idx);
                            const isCorrect = currentQuestion.correctAnswers.includes(String(idx));

                            return (
                                <label
                                    key={idx}
                                    className={`flex items-center gap-2 p-2 rounded cursor-pointer
                                                ${isSelected && !isCorrect} 
                                                ${isCorrect}`}
                                >
                                    <input
                                        type="radio"
                                        name={`question-${currentIndex}`}
                                        value={idx}
                                        checked={isSelected}
                                        readOnly
                                    />
                                    <span>{String.fromCharCode(65 + idx)}. {opt}</span>

                                    {isSelected && isCorrect && <i className="icon fa fa-check text-green-600 fa-fw"></i>}
                                    {isSelected && !isCorrect && <i className="icon fa fa-remove text-red-600 fa-fw"></i>}
                                    {!isSelected && isCorrect && <i className="icon fa fa-check text-green-600 fa-fw"></i>}
                                </label>
                            );
                        })}
                    </div>


                </div>

                {currentQuestion?.explanation && (
                    <div className="mt-3 p-3 bg-orange-100 ">
                        <strong>Giải thích:</strong> {currentQuestion.explanation}
                    </div>
                )}
                <div className="mt-6 flex justify-between">
                    <button
                        disabled={currentIndex === 0}
                        onClick={() => setCurrentIndex(prev => Math.max(prev - 1, 0))}
                        className="px-4 py-2 bg-gray-200 rounded hover:bg-gray-300"
                    >
                        Câu trước
                    </button>

                    {currentIndex < quiz.questions.length - 1 ? (
                        <button
                            onClick={() => setCurrentIndex(prev => prev + 1)}
                            className="px-4 py-2 bg-blue-700 text-white rounded hover:bg-blue-800"
                        >
                            Câu tiếp
                        </button>
                    ) : (
                        <button
                            onClick={() => navigate(`/course/${id}/module/${moduleId}/quizzes/${quizzesId}/overview`)}
                            className="px-4 py-2 bg-blue-700 text-white rounded hover:bg-blue-800"
                        >
                            Hoàn thành việc xem lại
                        </button>
                    )}
                </div>
            </div>

            <SubmissionSidebar
                questions={quiz.questions}
                submissionAnswers={submission.answers?.reduce((acc, a) => {
                    acc[a.questionId] = a.isCorrect ? "correct" : "wrong";
                    return acc;
                }, {})}
                selected={currentIndex}
                onSelect={setCurrentIndex}
            />
        </div>
    );
}
