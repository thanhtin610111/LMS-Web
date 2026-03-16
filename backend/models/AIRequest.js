const mongoose = require("mongoose");

const aiRequestSchema = new mongoose.Schema({
  teacher: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  inputText: String,
  outputQuizId: { type: mongoose.Schema.Types.ObjectId, ref: "Quiz" },
  modelUsed: { type: String, default: "gpt-4o-mini" },
  createdAt: { type: Date, default: Date.now },
});

module.exports = mongoose.model("AIRequest", aiRequestSchema);
