  const mongoose = require("mongoose");

  const submissionSchema = new mongoose.Schema({
    student: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    quiz: { type: mongoose.Schema.Types.ObjectId, ref: "Quiz", required: true },
    answers: [
      {
        questionId: { type: String, required: true },
        selectedAnswer: String,
        isCorrect: Boolean,
      }
    ],
    score: { type: Number, default: 0 },
    maxScore: Number,
    submittedAt: { type: Date, default: Date.now },
    duration: Number, 
  });
  module.exports = mongoose.model("Submission", submissionSchema);