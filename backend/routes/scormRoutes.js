const express = require("express");
const router = express.Router();
const multer = require("multer");
const path = require("path");
const {
  uploadScorm,
  getScormsByModule,
  updateScorm,
  deleteScorm,
} = require("../controllers/scormController");

// Cấu hình multer
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, "uploads/"),
  filename: (req, file, cb) =>
    cb(null, Date.now() + path.extname(file.originalname)),
});
const upload = multer({ storage });

// Routes
router.post("/upload", upload.single("file"), uploadScorm);
router.get("/module/:moduleId", getScormsByModule);
router.put("/:id", updateScorm);
router.delete("/:id", deleteScorm);

module.exports = router;
