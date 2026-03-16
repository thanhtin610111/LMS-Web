// models/Scorm.js
const mongoose = require("mongoose");

const scormSchema = new mongoose.Schema({
  module: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Module",
    required: true,
  },
  title: {
    type: String,
    required: true,
  },
  description: String,
  fileUrl: {
    type: String, // đường dẫn file zip sau khi upload
    required: true,
  },
  extractedPath: String, // nơi lưu file giải nén để chạy
  launchFile: {
    type: String,
    default: "index.html", // file mặc định mở trong SCORM
  },
  order: {
    type: Number,
    default: 0,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model("Scorm", scormSchema);
