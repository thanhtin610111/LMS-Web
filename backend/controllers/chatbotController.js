
const { askAI } = require("../utils/aiChatbot");

const chatWithAI = async (req, res) => {
  try {
    const { message, context } = req.body;

    if (!message) {
      return res.status(400).json({ error: "Chưa có câu hỏi từ học viên." });
    }

    // Gọi Gemini AI trả lời
    const reply = await askAI(message, context || "");

    res.status(200).json({ reply });
  } catch (err) {
    console.error("❌ Lỗi chatbotController:", err);
    res.status(500).json({ error: "Có lỗi khi gọi AI chatbot." });
  }
};

module.exports = { chatWithAI };
    