const { GoogleGenerativeAI } = require("@google/generative-ai");
const API_KEY = "";
const genAI = new GoogleGenerativeAI(API_KEY);
const DEFAULT_MODEL = "gemini-2.5-flash";



async function askAI(question, context = "") {
  try {
    const prompt = `
Bạn là trợ lý giáo dục, trả lời ngắn gọn và dễ hiểu bằng tiếng Việt.
Nội dung khóa học / bài học: ${context}

Câu hỏi của học viên: ${question}
Trả lời ở dạng văn bản ngắn, không JSON.
`;
    const model = genAI.getGenerativeModel({ model: DEFAULT_MODEL });
    const res = await model.generateContent(prompt);
    return res.response?.text?.() ?? "AI không trả lời được câu hỏi này.";
  } catch (err) {
    console.error(" Lỗi AI chatbot:", err.message);
    return "Có lỗi xảy ra khi gọi AI.";
  }
}

module.exports = { askAI };
