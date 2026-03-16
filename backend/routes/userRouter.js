const express = require("express");
const {
  registerUser,
  loginUser,
  logoutUser,
  getUserProfile,
  updateUserProfile,
  changePassword,
  updateAvatar,
  deleteAvatar,
  completeLesson,
  getLessonStatus,
  uncompleteLesson,
  getUserOverview,
  getTeacherOverview,
  getCourseSuggestions,
  getAllUsers,
  adminCreateUser,
  adminUpdateUser,
  adminResetPassword,
  adminDeleteUser,getAdminOverview

} = require("../controllers/userController");

const router = express.Router();
const upload = require("../middlewares/uploadMiddleware");


router.get("/admin/overview", getAdminOverview);
router.get("/admin/users",  getAllUsers);
router.post("/admin/users",  adminCreateUser);
router.put("/admin/users/:id",  adminUpdateUser);
router.put("/admin/users/:id/reset-password", adminResetPassword);
router.delete("/admin/users/:id",  adminDeleteUser);

router.post("/register", registerUser);
router.post("/login", loginUser);
router.post("/logout", logoutUser);
router.get("/profile/:id", getUserProfile);
router.put("/update", updateUserProfile);
router.put("/change-password", changePassword);
router.post("/upload-avatar/:id", upload.single("avatar"), updateAvatar);
router.delete("/avatar/:id", deleteAvatar);
router.get("/:userId/suggestions", getCourseSuggestions);
router.get("/:userId/course/:courseId/lesson/:lessonId/status", getLessonStatus);
router.put("/:userId/course/:courseId/lesson/:lessonId/complete", completeLesson);
router.put("/:userId/course/:courseId/lesson/:lessonId/uncomplete",uncompleteLesson);
router.get("/:userId/overview", getUserOverview);
router.get("/:userId/overview/teacher", getTeacherOverview);


module.exports = router;
