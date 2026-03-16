const Enrollment = require("../models/Enrollment");
const Course = require("../models/Course");
const User = require("../models/User");
const Module = require("../models/Module");

const Submission = require("../models/Submission");

const enrollCourse = async (req, res) => {
  try {
    const { student, course } = req.body;

    const user = await User.findById(student);
    if (!user || user.role !== "student" ) {
      return res.status(403).json({ message: "Chỉ học sinh mới được đăng ký khóa học." });
    }

    const exists = await Enrollment.findOne({ student, course });
    if (exists)
      return res.status(400).json({ message: "Bạn đã đăng ký khóa học này rồi." });

    // Tạo enrollment
    const enrollment = await Enrollment.create({ student, course });

    // Cập nhật studentsCount
    await Course.findByIdAndUpdate(course, { $inc: { studentsCount: 1 } });

    // ✅ Push course vào user.courses nếu chưa có
    let courseProgress = user.courses.find(c => c.courseId.toString() === course);
    if (!courseProgress) {
      user.courses.push({ courseId: course, progress: 0, lessons: [] });
      await user.save();
    }

    res.status(201).json({
      message: "Đăng ký khóa học thành công!",
      enrollment,
    });
  } catch (error) {
    console.error("Enroll error:", error);
    res.status(500).json({ message: "Lỗi server khi đăng ký khóa học." });
  }
};


// 📚 Lấy danh sách khóa học đã đăng ký
const getEnrollmentsByStudent = async (req, res) => {
  try {
    const enrollments = await Enrollment.find({ student: req.params.studentId })
      .populate("course", "title description thumbnail");

    res.status(200).json(enrollments);
  } catch (error) {
    console.error("Get enrollments error:", error);
    res.status(500).json({ message: "Lỗi server khi lấy danh sách khóa học đã đăng ký." });
  }
};

// 📈 Cập nhật tiến độ
const updateProgress = async (req, res) => {
  try {
    const { progress } = req.body;
    const updated = await Enrollment.findByIdAndUpdate(
      req.params.id,
      { progress },
      { new: true }
    );

    res.status(200).json({
      message: "Cập nhật tiến độ thành công!",
      enrollment: updated,
    }); 
  } catch (error) {
    console.error("Update progress error:", error);
    res.status(500).json({ message: "Lỗi server khi cập nhật tiến độ." });
  }
};

const unenrollCourse = async (req, res) => {
  try {
    const enrollment = await Enrollment.findById(req.params.enrollmentId);
    if (!enrollment) return res.status(404).json({ message: "Không tìm thấy đăng ký." });

    const studentId = enrollment.student;
    const courseId = enrollment.course;

    // 1️⃣ Giảm số lượng học viên
    await Course.findByIdAndUpdate(courseId, { $inc: { studentsCount: -1 } });

    // 2️⃣ Xóa Submission của học viên trong các quiz của khóa học
    const modules = await Module.find({ course: courseId }).select("_id quizzes");
    const quizIds = modules.reduce((arr, m) => arr.concat(m.quizzes || []), []);
    
    await Submission.deleteMany({
      student: studentId,
      quiz: { $in: quizIds }
    });
   

    // 5️⃣ Xóa Enrollment
    await Enrollment.findByIdAndDelete(req.params.enrollmentId);

    res.status(200).json({ message: "Hủy đăng ký thành công và xóa dữ liệu liên quan!" });
  } catch (error) {
    console.error("Unenroll error:", error);
    res.status(500).json({ message: "Lỗi server khi hủy đăng ký." });
  }
};
// Lấy danh sách học viên theo course
const getEnrollmentsByCourse = async (req, res) => {
  try {
    const { course } = req.query;

    const enrollments = await Enrollment.find({ course })
      .populate("student", "name email");

    res.status(200).json(enrollments);
  } catch (err) {
    console.error("Get enrollments by course error:", err);
    res.status(500).json({ message: "Lỗi server khi lấy danh sách thành viên." });
  }
};


module.exports = {
  enrollCourse,
  getEnrollmentsByStudent,
  updateProgress,
  unenrollCourse,
  getEnrollmentsByCourse
};
