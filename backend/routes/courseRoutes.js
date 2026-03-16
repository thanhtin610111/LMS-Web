const express = require("express");
const router = express.Router();
const upload = require("../middlewares/uploadMiddleware");
const {
  createCourse,
  getAllCourses,
  getCourseById,
  updateCourse,
  deleteCourse,
  uploadThumbnail,
  deleteCourseThumbnail
} = require("../controllers/courseController");

router.post("/", upload.single("thumbnail"), createCourse);
router.get("/", getAllCourses);
router.post("/upload-thumbnail/:id", upload.single("thumbnail"), uploadThumbnail);

router.get("/:id", getCourseById);
router.put("/:id", upload.single("thumbnail"),updateCourse);
router.delete("/:id/thumbnail", deleteCourseThumbnail);
router.delete("/:id", deleteCourse);

module.exports = router;
