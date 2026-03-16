const express = require("express");
const router = express.Router();
const {
  enrollCourse,
  getEnrollmentsByStudent,
  updateProgress,
  unenrollCourse,
  getEnrollmentsByCourse,
} = require("../controllers/enrollmentController");

router.post("/", enrollCourse);
router.get("/student/:studentId", getEnrollmentsByStudent);
router.get("/", getEnrollmentsByCourse); 
router.put("/:id/progress", updateProgress);
router.delete("/:enrollmentId", unenrollCourse);

module.exports = router;
