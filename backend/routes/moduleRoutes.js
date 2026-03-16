const express = require("express");
const router = express.Router();
const {
  createModule,
  getModulesByCourse,
  updateModule,
  deleteModule,
  reorderModules
} = require("../controllers/moduleController");


router.put("/reorder", reorderModules);
router.post("/", createModule);
router.get("/course/:courseId", getModulesByCourse);
router.put("/:id", updateModule);
router.delete("/:id", deleteModule);



module.exports = router;
