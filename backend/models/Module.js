const mongoose = require("mongoose");

const moduleSchema = new mongoose.Schema({
  course: { type: mongoose.Schema.Types.ObjectId, ref: "Course", required: true },
  title: { type: String, required: true }, 
  order: { type: Number, default: 0 }, // Thứ tự 
  lessons: [{ type: mongoose.Schema.Types.ObjectId, ref: "Lesson" }], 
  quizzes: [{ type: mongoose.Schema.Types.ObjectId, ref: "Quiz" }], 
  scorms: [{ type: mongoose.Schema.Types.ObjectId, ref: "Scorm" }],
  createdAt: { type: Date, default: Date.now },
});

module.exports = mongoose.model("Module", moduleSchema);
