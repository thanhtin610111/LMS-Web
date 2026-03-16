const express = require("express");
const router = express.Router();
const upload = require("../middlewares/uploadMiddleware");

// ✅ Upload ảnh từ TinyMCE
router.post("/tinymce", upload.single("file"), (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: "Không có file tải lên." });
    }

    // Tạo URL public cho ảnh
    const fileUrl = `http://localhost:5002/uploads/${req.file.filename}`;
    // ⚠️ TinyMCE bắt buộc trả về JSON có key là "location"
    res.json({ location: fileUrl });
  } catch (err) {
    console.error("❌ Lỗi upload TinyMCE:", err);
    res.status(500).json({ error: "Lỗi server khi upload." });
  }
});

module.exports = router;
