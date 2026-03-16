const multer = require("multer");
const path = require("path");

// Cấu hình nơi lưu file
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, "uploads/"); // tạo thư mục 'uploads' nếu chưa có
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + path.extname(file.originalname)); // tên file = timestamp + đuôi
  },
});

// Chỉ chấp nhận ảnh
const fileFilter = (req, file, cb) => {
  const allowed = ["image/jpeg", "image/png", "image/jpg",
                    "video/mp4","video/webm","video/ogg",
                  "application/pdf"];
  if (allowed.includes(file.mimetype)) cb(null, true);
  else cb(new Error("Chỉ hỗ trợ file ảnh (.jpg, .png, .jpeg)"));
};

const upload = multer({ storage, fileFilter });

module.exports = upload;
