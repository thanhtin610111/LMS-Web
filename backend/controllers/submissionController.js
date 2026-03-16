const Submission = require("../models/Submission");
const Quiz = require("../models/Quiz");

// 🟢 Nộp bài làm quiz
const submitQuiz = async (req, res) => {
  try {
    const { quizId, studentId, answers } = req.body;

    const quiz = await Quiz.findById(quizId);
    if (!quiz) return res.status(404).json({ message: "Không tìm thấy quiz." });


    let score = 0;
    let maxScore = 0;
    const resultAnswers = [];

    quiz.questions.forEach((q) => {
      const studentAns = answers.find((a) => a.questionId === q._id.toString());
      const isCorrect = studentAns
        ? q.correctAnswers.includes(studentAns.selectedAnswer)
        : false;

      if (isCorrect) score += q.points || 1;
      maxScore += q.points || 1;

      resultAnswers.push({
        questionId: q._id,
        selectedAnswer: studentAns ? studentAns.selectedAnswer : null,
        isCorrect,
      });
    });

    // ✅ Tính điểm thang 10
    const finalScore = Math.round((score / maxScore) * 10 * 10) / 10;

    const submission = await Submission.create({
      student: studentId,
      quiz: quizId,
      answers: resultAnswers,
      score: finalScore,
      maxScore: 10,
    });

    // Populate quiz.module trước khi trả về
    await submission.populate({
      path: "quiz",
      populate: { path: "module", select: "_id course" } // chọn course và id của module
    });

    res.status(201).json({
      message: "Nộp bài thành công!",
      submission,
      result: {
        totalQuestions: quiz.questions.length,
        correct: resultAnswers.filter((a) => a.isCorrect).length,
        score: finalScore,
        percent: ((finalScore / 10) * 100).toFixed(2),
      },
    });

  } catch (err) {
    console.error("❌ Submit quiz error:", err);
    res.status(500).json({ message: "Lỗi server khi nộp bài.", error: err.message });
  }
};


const getSubmissionsByStudent = async (req, res) => {
  try {
    const { studentId } = req.params;
    console.log("Fetching submissions for studentId:", studentId);

    const submissions = await Submission.find({ student: studentId })
      .populate({
        path: "quiz",
        select: "title module",
        populate: {
          path: "module",
          select: "course", 
        },
      })
      .sort({ submittedAt: -1 });

    console.log("Submissions found:", submissions.length);

    res.status(200).json(submissions);
  } catch (err) {
    console.error("❌ Get submissions error:", err);
    res.status(500).json({ message: "Lỗi server khi lấy kết quả làm bài.", error: err.message });
  }
};

const getSubmissionById = async (req, res) => {
  try {
    const { submissionId } = req.params;
    const submission = await Submission.findById(submissionId).lean();
    if (!submission) return res.status(404).json({ message: "Không tìm thấy submission." });

    const quiz = await Quiz.findById(submission.quiz).lean();
    res.status(200).json({ submission, quiz });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Lỗi server khi lấy kết quả làm bài." });
  }
};


module.exports = {
  submitQuiz,
  getSubmissionsByStudent,
  getSubmissionById
};
