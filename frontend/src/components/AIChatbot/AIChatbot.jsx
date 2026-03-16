import React, {
  useState,
  useEffect,
  useRef,
  forwardRef,
  useImperativeHandle,
} from "react";
import axios from "axios";

const AIChatbot = forwardRef(({ user }, ref) => {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef(null);
  const textareaRef = useRef(null);

  const userId = user?._id || "guest";
  const STORAGE_KEY = `ai_chat_history_${userId}`;

  useImperativeHandle(ref, () => ({
    openChat: () => setOpen(true),
    closeChat: () => setOpen(false),
  }));

  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) setMessages(JSON.parse(saved));
  }, [STORAGE_KEY]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(messages));
  }, [messages]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
      textareaRef.current.style.height = input ? `${textareaRef.current.scrollHeight}px` : "40px";
    }
  }, [input]);

  const sendMessage = async () => {
    if (!input.trim()) return;

    const userMsg = {
      role: "user",
      content: input,
      time: new Date().toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit" }),
    };
    setMessages((prev) => [...prev, userMsg]);

    setInput("");
    setLoading(true);

    try {
      const res = await axios.post("http://localhost:5002/api/chatbot", { message: userMsg.content, userId });
      const aiMsg = {
        role: "ai",
        content: res.data.reply,
        time: new Date().toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit" }),
      };
      setMessages((prev) => [...prev, aiMsg]);
    } catch (err) {
      setMessages((prev) => [...prev, { role: "ai", content: "Lỗi kết nối AI!", time: new Date().toLocaleTimeString() }]);
    } finally {
      setLoading(false);
    }
  };

  const clearHistory = () => {
    localStorage.removeItem(STORAGE_KEY);
    setMessages([]);
    if (textareaRef.current) textareaRef.current.style.height = "40px";
  };

  return (
    <>
      {!open && (
        <button
          onClick={() => setOpen(true)}
          className="fixed bottom-6 right-4 bg-blue-600 text-white p-4 rounded-full shadow-xl hover:bg-blue-700 transition"
        >
          💬
        </button>
      )}

      {open && (
        <div className="fixed bottom-5 right-1 w-70 h-[600px] bg-white rounded-xl shadow-2xl border border-gray-200 flex flex-col">
          {/* Header */}
          <div className="flex justify-between items-center px-4 py-1 bg-blue-600 text-white rounded-t-xl">
            <span className="font-semibold">AI Chatbot</span>
            <button onClick={() => setOpen(false)} className="text-3xl">×</button>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-3 space-y-3 bg-gray-50">
            {messages.map((m, i) => (
              <div key={i} className={`flex items-end gap-2 ${m.role === "user" ? "justify-end" : ""}`}>
                {m.role === "ai" && <img src="https://cdn-icons-png.flaticon.com/512/4712/4712027.png" className="w-7 h-7 rounded-full" alt="AI" />}
                <div className={`px-3 py-2 rounded-2xl max-w-[70%] text-sm leading-relaxed break-words ${m.role === "user" ? "bg-blue-500 text-white rounded-br-none" : "bg-gray-200 text-gray-800 rounded-bl-none"}`}>
                  {m.content}
                  <div className="text-[10px] text-gray-600 mt-1">{m.time}</div>
                </div>
              </div>
            ))}
            {loading && <div className="text-gray-600 text-sm">Đang trả lời...</div>}
            {messages.length > 0 && (
              <div className="flex justify-center mt-3">
                <button onClick={clearHistory} className="text-xs text-red-600 bg-gray-300 px-3 py-1 rounded-full hover:bg-gray-400">
                  Xóa lịch sử
                </button>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Input */}
          <div className="p-3 border-t border-gray-300 bg-white flex gap-2 items-end">
            <textarea
              ref={textareaRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); sendMessage(); } }}
              rows={1}
              className="flex-1 border border-gray-300 p-2 rounded-lg outline-none focus:border-blue-500 resize-none overflow-hidden"
              placeholder="Nhập tin nhắn..."
              style={{ minHeight: "40px" }}
            />
            <button onClick={sendMessage} className="bg-blue-600 text-white px-3 py-2 rounded-lg hover:bg-blue-700">Gửi</button>
          </div>
        </div>
      )}
    </>
  );
});

export default AIChatbot;
