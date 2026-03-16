const mongoose = require("mongoose");

const courseSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: String,
  thumbnail: {type: String , default: "http://localhost:5002/uploads/NoImage.png"},
  teacher: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  modules: [{ type: mongoose.Schema.Types.ObjectId, ref: "Module" }],
  major: { type: mongoose.Schema.Types.ObjectId, ref: "Major" }, 
  studentsCount: { type: Number, default: 0 },
  createdAt: { type: Date, default: Date.now },
});

module.exports = mongoose.model("Course", courseSchema);
  