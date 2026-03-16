const express = require("express");
const router = express.Router();
const upload = require("../middlewares/uploadMiddleware");
const {
  createLesson,
  getLessonsByModule,
  getLessonById,
  updateLesson,
  deleteLesson,
} = require("../controllers/lessonController");


router.post("/", createLesson);
router.get("/module/:moduleId", getLessonsByModule);
router.get("/:id", getLessonById);
router.put("/:id", upload.single("attachment"), updateLesson);
router.delete("/:id", deleteLesson);

module.exports = router;
