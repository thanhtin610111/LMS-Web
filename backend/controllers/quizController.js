const mongoose = require("mongoose");
const Quiz = require("../models/Quiz");
const Module = require("../models/Module");
const fs = require("fs");
const pdfParse = require("pdf-parse"); 
const { generateAIQuizFromText } = require("../utils/aiQuizGenerator");

//  Tạo quiz (thủ công hoặc AI)
const createQuiz = async (req, res) => {
  try {
    const {
      module: moduleId,
      title,
      createdBy,
      type = "manual",
      questions = [],
      sourceType,
      sourceId,
      sourceFile,
      aiPrompt,
      text, // dùng cho AI
      numQuestions = 5,
    } = req.body;

    if (!moduleId || !title || !createdBy) {
      return res.status(400).json({ message: "Thiếu thông tin bắt buộc!" });
    }

    let quizData = {
      module: moduleId,
      title,
      createdBy,
      type,
      sourceType,
      sourceId,
      sourceFile,
      aiPrompt,
    };

    //  Nếu quiz tạo bằng AI
    if (type === "ai") {
      if (!text && !aiPrompt) {
        return res.status(400).json({ message: "Thiếu nội dung để tạo quiz bằng AI!" });
      }

      //  Gọi AI để sinh quiz
      const aiQuestions = await generateAIQuizFromText(text || aiPrompt, Number(numQuestions));

      if (!aiQuestions || aiQuestions.length === 0) {
        return res.status(500).json({ message: "AI không tạo được câu hỏi hợp lệ." });
      }

      quizData.questions = aiQuestions;
      quizData.aiModel = "gpt-4o-mini";
      quizData.generatedAt = new Date();
    } else {
      //  Quiz thủ công
      quizData.questions = questions;
    }

    //  Lưu quiz vào DB
    const quiz = await Quiz.create(quizData);

    //  Gắn quiz vào module tương ứng
    await Module.findByIdAndUpdate(moduleId, { $push: { quizzes: quiz._id } });

    res.status(201).json({
      message: type === "ai" ? " Tạo quiz bằng AI thành công!" : " Tạo quiz thủ công thành công!",
      quiz,
    });
  } catch (err) {
    console.error("❌ Create quiz error:", err);
    res.status(500).json({ message: "Lỗi khi tạo quiz.", error: err.message });
  }
};

//  Lấy tất cả quiz của 1 module
const getQuizzesByModule = async (req, res) => {
  try {
    const { moduleId } = req.params;
    if (!moduleId) return res.status(400).json({ message: "Thiếu moduleId" });

    const quizzes = await Quiz.find({ module: moduleId })
      .sort({ createdAt: -1 })
      .populate("createdBy", "name email");

    res.status(200).json(quizzes);
  } catch (err) {
    console.error("❌ Get quizzes error:", err);
    res.status(500).json({ message: "Lỗi server khi lấy danh sách quiz." });
  }
};

//  Lấy 1 quiz theo ID
const getQuizById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "ID quiz không hợp lệ." });
    }

    const quiz = await Quiz.findById(id)
      .populate("module", "title")
      .populate("createdBy", "name email");

    if (!quiz) {
      return res.status(404).json({ message: "Không tìm thấy quiz." });
    }

    res.status(200).json(quiz);
  } catch (err) {
    console.error("❌ Get quiz by ID error:", err);
    res.status(500).json({ message: "Lỗi server khi lấy quiz.", error: err.message });
  }
};

// Cập nhật quiz
const updateQuiz = async (req, res) => {
  try {
    const { id } = req.params;
    const updated = await Quiz.findByIdAndUpdate(id, req.body, { new: true });

    if (!updated) return res.status(404).json({ message: "Không tìm thấy quiz để cập nhật." });

    res.status(200).json({ message: "Cập nhật quiz thành công!", quiz: updated });
  } catch (err) {
    console.error("❌ Update quiz error:", err);
    res.status(500).json({ message: "Lỗi server khi cập nhật quiz." });
  }
};

//  Xóa quiz
const deleteQuiz = async (req, res) => {
  try {
    const { id } = req.params;
    const deleted = await Quiz.findByIdAndDelete(id);

    if (!deleted) return res.status(404).json({ message: "Không tìm thấy quiz để xóa." });

    if (deleted.module) {
      await Module.findByIdAndUpdate(deleted.module, { $pull: { quizzes: deleted._id } });
    }

    res.status(200).json({ message: "Đã xóa quiz thành công." });
  } catch (err) {
    console.error("❌ Delete quiz error:", err);
    res.status(500).json({ message: "Lỗi server khi xóa quiz." });
  }
};

//  Sinh quiz AI từ text hoặc PDF
const generateQuizAI = async (req, res) => {
  try {
    const { quizId, text, numQuestions, createdBy } = req.body;
    console.log("req.body:", req.body);
    let sourceText = text;

    // Nếu có file PDF
    if (req.file && req.file.mimetype === "application/pdf") {
      try {
        console.log("📂 Đang đọc file PDF:", req.file.path);
        const fileBuffer = fs.readFileSync(req.file.path);

        const data = await pdfParse(fileBuffer); 
        sourceText = data.text;

        console.log("📄 Đọc xong PDF, độ dài text:", sourceText.length);
      } catch (err) {
        console.error("❌ Lỗi khi đọc file PDF:", err);
        return res.status(500).json({
          message: "Không thể đọc nội dung từ file PDF.",
          error: err.message,
        });
      }
    }

    if (!sourceText) {
      return res.status(400).json({ message: "Không có nội dung để tạo quiz." });
    }

    const quizData = await generateAIQuizFromText(sourceText, Number(numQuestions) || 5);

    res.status(200).json({
      message: "Tạo quiz bằng AI thành công!",
      quiz: quizData,
    });
  } catch (error) {
    console.error("❌ Lỗi khi gọi AI:", error);
    res.status(500).json({
      message: "Không thể tạo câu hỏi bằng AI.",
      error: error.message,
    });
  }
};

module.exports = {
  createQuiz,
  getQuizzesByModule,
  getQuizById,
  updateQuiz,
  deleteQuiz,
  generateQuizAI
};
