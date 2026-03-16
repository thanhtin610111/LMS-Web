const express = require("express");
const router = express.Router();
const { getMajors
    , createMajor, 
    deleteMajor
 } = require("../controllers/majorController");

router.get("/", getMajors);
router.post("/", createMajor);
router.delete("/:id", deleteMajor);
module.exports = router;
