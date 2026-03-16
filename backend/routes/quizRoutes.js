const express = require("express");
const router = express.Router();
const upload = require("../middlewares/uploadMiddleware");
const {
  createQuiz,
  getQuizzesByModule,
  getQuizById,
  updateQuiz,
  deleteQuiz,
  generateQuizAI 
} = require("../controllers/quizController");

// ✅ Tạo quiz mới
router.post("/", createQuiz);
router.post("/ai", upload.single("file"), generateQuizAI);
// ✅ Lấy danh sách quiz của 1 module
router.get("/module/:moduleId", getQuizzesByModule);

// ✅ Lấy quiz theo ID
router.get("/:id", getQuizById);

// ✅ Cập nhật quiz
router.put("/:id", updateQuiz);

// ✅ Xóa quiz
router.delete("/:id", deleteQuiz);

module.exports = router;
