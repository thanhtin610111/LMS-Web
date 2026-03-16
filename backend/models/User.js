  const mongoose = require("mongoose");

  const userSchema = new mongoose.Schema({
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    role: { type: String, enum: ["student", "teacher", "admin"], default: "student" },
    avatar: { type: String, default: "" },
    bio: { type: String },
    courses: [
      {
        courseId: { type: mongoose.Schema.Types.ObjectId, ref: "Course" },
        progress: { type: Number, default: 0 },
        enrolledAt: { type: Date, default: Date.now },
        lastAccess: { type: Date },
        lessons: [
                    {
                      lessonId: { type: mongoose.Schema.Types.ObjectId, ref: "Lesson" },
                      completed: { type: Boolean, default: false },
                      completedAt: { type: Date },
                    },
                  ]
      },
    ],
    quizHistory: [
      {
        quizId: { type: mongoose.Schema.Types.ObjectId, ref: "Quiz" },
        score: { type: Number },
        date: { type: Date, default: Date.now },
      },
    ],
    activityLogs: [
      {
        action: { type: String },
        timestamp: { type: Date, default: Date.now },
        meta: { type: Object },
      },
    ],
    createdAt: { type: Date, default: Date.now },
  });

  module.exports = mongoose.model("User", userSchema);
