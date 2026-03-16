const mongoose = require("mongoose");

const lessonSchema = new mongoose.Schema({
  module: {type: mongoose.Schema.Types.ObjectId,ref: "Module",required: true},
  title: { type: String, required: true },
  content: { type: String }, // text hoặc markdown
  videoUrl: String,
  attachment: String, // file PDF, DOCX, ...
  order: Number,
  createdAt: { type: Date, default: Date.now },
});

module.exports = mongoose.model("Lesson", lessonSchema);
