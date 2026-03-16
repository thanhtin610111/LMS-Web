const { GoogleGenerativeAI } = require("@google/generative-ai");
const API_KEY = "";
const genAI = new GoogleGenerativeAI(API_KEY);
const DEFAULT_MODEL = "gemini-2.5-flash";



function extractJSON(raw) {
  if (!raw || typeof raw !== "string") throw new Error("Không có dữ liệu AI trả về");
  const cleaned = raw.replace(/```json|```/g, "").trim();

  try {
    return JSON.parse(cleaned);
  } catch {
    const start = cleaned.search(/[\{\[]/);
    if (start === -1) throw new Error("Không tìm thấy JSON");
    const end = cleaned.lastIndexOf("}") + 1 || cleaned.lastIndexOf("]") + 1;
    return JSON.parse(cleaned.slice(start, end));
  }
}

/** Sinh quiz từ văn bản */
async function generateAIQuizFromText(text, numQuestions = 5) {
  try {
    console.log(" Gọi Gemini model:", DEFAULT_MODEL);
    const prompt = `
Tạo ${numQuestions} câu hỏi trắc nghiệm ngắn gọn bằng tiếng Việt dựa trên nội dung:
---
${text.slice(0, 5000)}
---
Trả về JSON mảng như sau, không thêm ký tự nào khác:
[
  {
    "questionText": "Câu hỏi?",
    "options": ["A", "B", "C", "D"],
    "correctAnswers": [0],
    "explanation": "Giải thích ngắn"
  }
]
`;

    const model = genAI.getGenerativeModel({ model: DEFAULT_MODEL });
    const res = await model.generateContent(prompt);
    const raw = res.response?.text?.() ?? "";

    // parse kết quả
    const parsed = extractJSON(raw);
    let questions = Array.isArray(parsed)
      ? parsed
      : Array.isArray(parsed.questions)
      ? parsed.questions
      : [];

    if (!questions.length) throw new Error("AI không trả về danh sách câu hỏi hợp lệ");

    // Chuẩn hóa field
    return questions.map((q) => ({
      questionText: q.questionText || q.text || "",
      options: Array.isArray(q.options) ? q.options : [],
      correctAnswers: Array.isArray(q.correctAnswers)
        ? q.correctAnswers
        : typeof q.correct === "number"
        ? [q.correct]
        : [],
      explanation: q.explanation || "",
    }));
  } catch (err) {
    console.error(" Lỗi AI:", err.message);
    // fallback data giả để frontend vẫn chạy
    return Array.from({ length: numQuestions }).map((_, i) => ({
      questionText: `Câu hỏi mẫu ${i + 1}`,
      options: ["A", "B", "C", "D"],
      correctAnswers: [0],
      explanation: "Dữ liệu giả để test",
    }));
  }
}

module.exports = { generateAIQuizFromText };
