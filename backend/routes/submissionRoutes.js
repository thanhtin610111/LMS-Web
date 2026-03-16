// routes/submissionRoutes.js
const express = require("express");
const router = express.Router();
const {
  submitQuiz,
  getSubmissionsByStudent,
  getSubmissionById
} = require("../controllers/submissionController");


router.post("/submit", submitQuiz);

router.get("/student/:studentId", getSubmissionsByStudent);
router.get("/:submissionId", getSubmissionById);
module.exports = router;
