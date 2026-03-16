const mongoose = require("mongoose");

const questionSchema = new mongoose.Schema({
  questionText: { type: String, required: true },
  options: [{ type: String, required: true, default: [] }], 
  correctAnswers: [{ type: String, default: [] }], 
  explanation: { type: String }, 
});

const quizSchema = new mongoose.Schema({
  module: { type: mongoose.Schema.Types.ObjectId, ref: "Module", required: true },
  title: { type: String, required: true },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  type: { type: String, enum: ["manual", "ai"], default: "manual" },
  
  // ✅ danh sách câu hỏi
  questions: { type: [questionSchema], default: [] },

  // ✅ nguồn dữ liệu (tùy chọn)
  sourceType: { type: String, enum: ["Lesson", "PDF", "Custom"], default: "Custom" },
  sourceId: { type: mongoose.Schema.Types.ObjectId, refPath: "sourceType" }, 
  aiPrompt: String, 
  aiModel: String, 
  generatedAt: Date, 

  sourceFile: String, 
  timeLimit: { type: Number, default: 0 },
  attemptsAllowed: { type: Number },
  createdAt: { type: Date, default: Date.now },
});

// ✅ Hàm tính điểm tự động (ảo)
quizSchema.methods.calculateScore = function (correctCount) {
  if (!this.questions.length) return 0;
  return Math.round((correctCount / this.questions.length) * 10 * 10) / 10; // làm tròn 1 chữ số
};

module.exports = mongoose.model("Quiz", quizSchema);
