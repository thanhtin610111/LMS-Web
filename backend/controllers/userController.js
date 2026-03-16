const User = require("../models/User");
const bcrypt = require("bcryptjs");
const Course = require("../models/Course");
const Module = require("../models/Module");
const Submission = require("../models/Submission")
const jwt = require("jsonwebtoken");
const Enrollment = require("../models/Enrollment");
const mongoose = require("mongoose");
const JWT_SECRET = "my_super_secret_key_123";
const Quiz = require("../models/Quiz"); 
const Scorm = require("../models/Scorm");
const Lesson = require("../models/Lesson");




// Hàm tạo token
const generateToken = (id) => {
  return jwt.sign({ id }, JWT_SECRET, { expiresIn: "7d" });
};

//  Đăng ký người dùng
const registerUser = async (req, res) => {
  try {
    const { name, email, password, role } = req.body;

    if (!name || !email || !password)
      return res.status(400).json({ message: "Vui lòng nhập đầy đủ thông tin." });

    const existingUser = await User.findOne({ email });
    if (existingUser)
      return res.status(400).json({ message: "Email đã tồn tại." });

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const newUser = await User.create({
      name,
      email,
      password: hashedPassword,
      role: role || "student",
    });

    res.status(201).json({
      message: "Đăng ký thành công!",
      user: {
        _id: newUser._id,
        name: newUser.name,
        email: newUser.email,
        role: newUser.role,
        token: generateToken(newUser._id),
      },
    });
  } catch (error) {
    console.error("Register error:", error);
    res.status(500).json({ message: "Lỗi server khi đăng ký." });
  }
};

// Đăng nhập người dùng
const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });

    if (!user)
      return res.status(404).json({ message: "Không tìm thấy người dùng." });

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch)
      return res.status(400).json({ message: "Sai mật khẩu." });

    const token = generateToken(user._id);

    // ✅ Loại bỏ mật khẩu trước khi trả về
    const userWithoutPassword = user.toObject();
    delete userWithoutPassword.password;

    res.status(200).json({
      message: "Đăng nhập thành công!",
      user: { ...userWithoutPassword, token },
    });
  } catch (error) {
    console.error("Login error:", error);
    res.status(500).json({ message: "Lỗi server khi đăng nhập." });
  }
};


// Đăng xuất người dùng
const logoutUser = async (req, res) => {
  try {
    res.status(200).json({ message: "Đăng xuất thành công!" });
  } catch (error) {
    console.error("Logout error:", error);
    res.status(500).json({ message: "Lỗi server khi đăng xuất." });
  }
};

// Lấy thông tin user theo ID
const getUserProfile = async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select("-password");
    if (!user) return res.status(404).json({ message: "Không tìm thấy người dùng." });
    res.status(200).json(user);
  } catch (error) {
    console.error("Get profile error:", error);
    res.status(500).json({ message: "Lỗi server khi lấy hồ sơ." });
  }
};

// Cập nhật thông tin user
const updateUserProfile = async (req, res) => {
  try {
    const { id, name, bio, avatar } = req.body;
    const updatedUser = await User.findByIdAndUpdate(
      id,
      { name, bio, avatar },
      { new: true }
    ).select("-password");
    res.status(200).json({ message: "Cập nhật hồ sơ thành công!", user: updatedUser });
  } catch (error) {
    console.error("Update profile error:", error);
    res.status(500).json({ message: "Lỗi server khi cập nhật hồ sơ." });
  }
};

// Đổi mật khẩu
const changePassword = async (req, res) => {
  try {
    const { id, oldPassword, newPassword } = req.body;

    const user = await User.findById(id);
    if (!user) return res.status(404).json({ message: "Không tìm thấy người dùng." });

    const isMatchOld = await bcrypt.compare(oldPassword, user.password);
    if (!isMatchOld)
      return res.status(401).json({ message: "Mật khẩu cũ không đúng." });

    // ✅ Kiểm tra mật khẩu mới có trùng với mật khẩu cũ không
    const isSamePassword = await bcrypt.compare(newPassword, user.password);
    if (isSamePassword)
      return res.status(400).json({ message: "Mật khẩu mới không được trùng với mật khẩu hiện tại." });

    const salt = await bcrypt.genSalt(10);
    user.password = await bcrypt.hash(newPassword, salt);
    await user.save();

    res.status(200).json({ message: "Đổi mật khẩu thành công!" });
  } catch (error) {
    console.error("Change password error:", error);
    res.status(500).json({ message: "Lỗi server khi đổi mật khẩu." });
  }
};

const updateAvatar = async (req, res) => {
  try {
    const userId = req.params.id;
    if (!req.file) {
      return res.status(400).json({ message: "Không có file được upload." });
    }

    const filePath = `http://localhost:5002/uploads/${req.file.filename}`;

    const user = await User.findByIdAndUpdate(
      userId,
      { avatar: filePath },
      { new: true }
    ).select("-password");

    if (!user) {
      return res.status(404).json({ message: "Không tìm thấy người dùng." });
    }

    res.status(200).json({
      message: "Cập nhật avatar thành công!",
      user, // ✅ trả nguyên object user để frontend nhận lại user.avatar
    });
  } catch (error) {
    console.error("Upload avatar error:", error);
    res.status(500).json({ message: "Lỗi server khi upload avatar." });
  }
};

// 🗑️ Xóa avatar và trả lại avatar mặc định
const deleteAvatar = async (req, res) => {
  try {
    const userId = req.params.id;

    const user = await User.findById(userId);
    if (!user) return res.status(404).json({ message: "Không tìm thấy người dùng." });

    user.avatar = null;
    await user.save();

    res.status(200).json({
      message: "Đã xóa avatar, hiển thị avatar mặc định.",
      user,
    });
  } catch (error) {
    console.error("Delete avatar error:", error);
    res.status(500).json({ message: "Lỗi server khi xóa avatar." });
  }
};

// GET lesson status
const getLessonStatus = async (req, res) => {
  const { userId, courseId, lessonId } = req.params;
  try {
    const user = await User.findById(userId);
    if (!user) return res.status(404).json({ message: "User không tồn tại." });

    // Kiểm tra user đã đăng ký course chưa
    const courseProgress = user.courses.find(c => c.courseId.toString() === courseId);
    if (!courseProgress) return res.status(400).json({ message: "User chưa đăng ký khóa học này." });

    // Lấy status lesson
    const lesson = courseProgress.lessons.find(l => l.lessonId.toString() === lessonId);
    res.json({ completed: lesson ? lesson.completed : false });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Lỗi server." });
  }
};

// COMPLETE lesson
const completeLesson = async (req, res) => {
  const { userId, courseId, lessonId } = req.params;
  try {
    const user = await User.findById(userId);
    if (!user) return res.status(404).json({ message: "User không tồn tại." });

    // Kiểm tra user đã đăng ký course chưa
    const courseProgress = user.courses.find(c => c.courseId.toString() === courseId);
    if (!courseProgress) return res.status(400).json({ message: "User chưa đăng ký khóa học này." });

    // Cập nhật lesson
    let lesson = courseProgress.lessons.find(l => l.lessonId.toString() === lessonId);
    if (!lesson) {
      lesson = { lessonId, completed: true, completedAt: new Date() };
      courseProgress.lessons.push(lesson);
    } else {
      lesson.completed = true;
      lesson.completedAt = new Date();
    }

    // Tính tiến độ
    const course = await Course.findById(courseId).populate({
      path: "modules",
      populate: { path: "lessons" },
    });
    const allLessons = course.modules.reduce((arr, mod) => [...arr, ...mod.lessons], []);
    const completedLessons = allLessons.filter(l =>
      courseProgress.lessons.some(cl => cl.lessonId.toString() === l._id.toString() && cl.completed)
    ).length;
    courseProgress.progress = Math.round((completedLessons / allLessons.length) * 100);

    console.log("Total lessons:", allLessons.length);
    // Cập nhật enrollment
    const enrollment = await Enrollment.findOne({ student: userId, course: courseId });
    if (enrollment) {
      enrollment.progress = courseProgress.progress;
      await enrollment.save();
    }

    await user.save();

    res.json({ message: "Đã hoàn thành lesson", progress: courseProgress.progress, lesson });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Lỗi server" });
  }
};

// UN-COMPLETE lesson
const uncompleteLesson = async (req, res) => {
  const { userId, courseId, lessonId } = req.params;
  try {
    const user = await User.findById(userId);
    if (!user) return res.status(404).json({ message: "User không tồn tại." });

    // Kiểm tra user đã đăng ký course chưa
    const courseProgress = user.courses.find(c => c.courseId.toString() === courseId);
    if (!courseProgress)
      return res.status(400).json({ message: "User chưa đăng ký khóa học này." });

    // Tìm lesson trong user
    let lesson = courseProgress.lessons.find(
      l => l.lessonId.toString() === lessonId
    );

    if (!lesson) {
      // Nếu lesson chưa từng xuất hiện → tạo nhưng completed = false
      lesson = { lessonId, completed: false, completedAt: null };
      courseProgress.lessons.push(lesson);
    } else {
      lesson.completed = false;
      lesson.completedAt = null;
    }

    // --- Tính lại progress ---
    const course = await Course.findById(courseId).populate({
      path: "modules",
      populate: { path: "lessons" },
    });

    const allLessons = course.modules.reduce(
      (arr, mod) => [...arr, ...mod.lessons],
      []
    );

    const completedLessons = allLessons.filter(l =>
      courseProgress.lessons.some(
        cl => cl.lessonId.toString() === l._id.toString() && cl.completed
      )
    ).length;

    courseProgress.progress = Math.round(
      (completedLessons / allLessons.length) * 100
    );

    // Cập nhật Enrollment
    const enrollment = await Enrollment.findOne({ student: userId, course: courseId });
    if (enrollment) {
      enrollment.progress = courseProgress.progress;
      await enrollment.save();
    }

    await user.save();

    res.json({
      message: "Đã hủy hoàn thành lesson",
      progress: courseProgress.progress,
      lesson,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Lỗi server" });
  }
};

const getUserOverview = async (req, res) => {
  const { userId } = req.params;
  try {
    const user = await User.findById(userId).populate({
      path: "courses.courseId",
      populate: [
        {
          path: "modules",
          populate: { path: "lessons" }
        },
        {
          path: "teacher",
          select: "name email"
        },
        {
          path: "major",
          select: "name"
        }
      ]
    });

    if (!user) {
      return res.status(404).json({ message: "User không tồn tại." });
    }

    const submissions = await Submission.find({ student: userId }).populate({
      path: "quiz",
      populate: { path: "module" }
    });

    let totalLessons = 0;
    let completedLessons = 0;
    let totalScore = 0;
    let allQuizScores = [];

    const coursesStats = [];

    for (const courseProgress of user.courses) {
      const course = courseProgress.courseId;

      if (!course) continue;

      const lessons = course.modules.flatMap((m) => m.lessons);
      const lessonsCount = lessons.length;

      const completed = courseProgress.lessons.filter((l) =>
        l.completed &&
        lessons.some((lesson) => lesson._id.toString() === l.lessonId.toString())
      ).length;

      const courseSubmissions = submissions.filter(
        (s) =>
          s.quiz.module &&
          s.quiz.module.course &&
          s.quiz.module.course.toString() === course._id.toString()
      );

      const avgScore = courseSubmissions.length
        ? courseSubmissions.reduce((a, s) => a + s.score, 0) /
          courseSubmissions.length
        : 0;

      const highestScore = courseSubmissions.length
        ? Math.max(...courseSubmissions.map((s) => s.score))
        : 0;

      coursesStats.push({
        courseId: course._id,
        title: course.title,
        major: course.major?.name || "",
        teacher: course.teacher ? { name: course.teacher.name } : null,
        lessonsCount,
        completedLessons: completed,
        quizzesCount: courseSubmissions.length,
        averageScore: Number(avgScore.toFixed(2)),
        highestScore: Number(highestScore.toFixed(2))
      });

      totalLessons += lessonsCount;
      completedLessons += completed;
      totalScore += courseSubmissions.reduce((a, s) => a + s.score, 0);
      allQuizScores.push(...courseSubmissions.map((s) => s.score));
    }

    const totalQuizzesDone = submissions.length;

    const averageScoreOverall = totalQuizzesDone
      ? Number((totalScore / totalQuizzesDone).toFixed(2))
      : 0;

    const totalProgress = totalLessons
      ? Number(((completedLessons / totalLessons) * 100).toFixed(2))
      : 0;

    const highestScoreOverall = allQuizScores.length
      ? Number(Math.max(...allQuizScores).toFixed(2))
      : 0;

    return res.json({
      totalLessons,
      completedLessons,
      totalQuizzes: totalQuizzesDone,
      averageScore: averageScoreOverall,
      totalProgress,
      highestScoreOverall,
      courses: coursesStats
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Lỗi server khi lấy overview." });
  }
};

// GET /api/users/:teacherId/overview
const getTeacherOverview = async (req, res) => {
  const { userId  } = req.params;

  try {
    console.log("teacherId", userId );
    const teacherObjectId = new mongoose.Types.ObjectId(userId );

    // 1️⃣ Lấy tất cả khóa học giảng viên này dạy
    const courses = await Course.find({ teacher: teacherObjectId })
      .populate({
        path: "modules",
        populate: [
          { path: "lessons" },
          { path: "quizzes" }
        ]
      })
      .populate("major", "name");
console.log("courses", courses);
    if (!courses.length) {
      return res.json({
        totalCourses: 0,
        totalStudents: 0,
        totalLessons: 0,
        totalQuizzes: 0,
        averageScore: 0,
        highestScoreOverall: 0,
        courses: []
      });
    }

    // 2️⃣ Lấy tất cả quiz trong các module của khóa học
    const moduleIds = courses.flatMap(c => c.modules.map(m => m._id));
    const quizzes = await Quiz.find({ module: { $in: moduleIds } });
    const quizIds = quizzes.map(q => q._id);
    const totalQuizzesCreated = quizzes.length;
    // 3️⃣ Lấy tất cả submission liên quan
    const submissions = await Submission.find({ quiz: { $in: quizIds } });

    let totalLessons = 0;
    let totalStudents = 0;
    let allQuizScores = [];

    const coursesStats = [];

    for (const course of courses) {
      const lessons = course.modules.flatMap(m => m.lessons);
      const lessonsCount = lessons.length;

      // Lấy học viên đang học khóa này
      const enrollments = await Enrollment.find({ course: course._id });
      const studentsCount = enrollments.length;

      // Lọc quiz thuộc module của khóa học
      const courseModuleIds = course.modules.map(m => m._id.toString());
      const courseQuizIds = quizzes
        .filter(q => courseModuleIds.includes(q.module.toString()))
        .map(q => q._id.toString());

      // Lọc submissions liên quan khóa học
      const courseSubmissions = submissions.filter(s =>
        courseQuizIds.includes(s.quiz.toString())
      );

      const avgScore = courseSubmissions.length
        ? courseSubmissions.reduce((a, s) => a + s.score, 0) / courseSubmissions.length
        : 0;

      const highestScore = courseSubmissions.length
        ? Math.max(...courseSubmissions.map(s => s.score))
        : 0;

      coursesStats.push({
        courseId: course._id,
        title: course.title,
        major: course.major?.name || "",
        studentsCount,
        lessonsCount,
        quizzesCount: courseQuizIds.length,
        averageScore: Number(avgScore.toFixed(2)),
        highestScore: Number(highestScore.toFixed(2)),
      });

      totalLessons += lessonsCount;
      totalStudents += studentsCount;
      allQuizScores.push(...courseSubmissions.map(s => s.score));
    }

    const totalQuizzesDone = allQuizScores.length;
    const averageScoreOverall = totalQuizzesDone
      ? Number((allQuizScores.reduce((a, b) => a + b, 0) / totalQuizzesDone).toFixed(2))
      : 0;
    const highestScoreOverall = allQuizScores.length ? Math.max(...allQuizScores) : 0;

    res.json({
      totalCourses: courses.length,
      totalStudents,
      totalLessons,
      totalQuizzes: totalQuizzesCreated,
      averageScore: averageScoreOverall,
      highestScoreOverall,
      courses: coursesStats
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Lỗi server khi lấy TeacherOverview." });
  }
};


const getCourseSuggestions = async (req, res) => {
  const { userId } = req.params;

  try {
    // 1️⃣ Lấy tất cả khóa học user đã đăng ký
    const enrollments = await Enrollment.find({ student: userId })
      .populate({
        path: "course",
        populate: { path: "major", select: "name" }
      });

    const enrolledCourseIds = enrollments
      .map(e => e.course?._id)
      .filter(Boolean);

    const enrolledMajors = enrollments
      .map(e => e.course?.major?._id)
      .filter(Boolean);

    let suggestions = [];

    // 2️⃣ Nếu chưa có khóa học đăng ký → Random 4 khóa
    if (enrolledMajors.length === 0) {
      suggestions = await Course.aggregate([
        { $match: { _id: { $nin: enrolledCourseIds } } },
        { $sample: { size: 4 } }
      ]);
      return res.json(suggestions);
    }

    // 3️⃣ Lấy khóa học cùng ngành nhưng chưa học
    suggestions = await Course.find({
      major: { $in: enrolledMajors },
      _id: { $nin: enrolledCourseIds } // ✅ loại bỏ các khóa đã đăng ký
    })
      .limit(6)
      .populate("major", "name")
      .lean();

    // 4️⃣ Nếu ít hơn 4 khóa → lấy thêm random để đủ
    if (suggestions.length < 4) {
      const additional = await Course.aggregate([
        { $match: { _id: { $nin: enrolledCourseIds.concat(suggestions.map(c => c._id)) } } },
        { $sample: { size: 4 - suggestions.length } }
      ]);
      suggestions.push(...additional);
    }

    res.json(suggestions.slice(0, 4));
  } catch (err) {
    console.error("Get suggestion error:", err);
    res.status(500).json({ message: "Lỗi server khi lấy gợi ý khóa học." });
  }
};

const getAllUsers = async (req, res) => {
  try {
    const { search, role } = req.query;

    const filter = {};
    if (search) {
      filter.$or = [
        { name: new RegExp(search, "i") },
        { email: new RegExp(search, "i") }
      ];
    }
    if (role) filter.role = role;

    const users = await User.find(filter).select("-password");

    res.json(users);
  } catch (error) {
    res.status(500).json({ message: "Lỗi server khi lấy danh sách user." });
  }
};

const adminCreateUser = async (req, res) => {
  try {
    const { name, email, password, role } = req.body;

    if (!name || !email || !password || !role)
      return res.status(400).json({ message: "Thiếu thông tin." });

    const exist = await User.findOne({ email });
    if (exist) return res.status(400).json({ message: "Email đã tồn tại." });

    const hashed = await bcrypt.hash(password, 10);

    const user = await User.create({
      name,
      email,
      password: hashed,
      role
    });

    res.status(201).json({
      message: "Tạo người dùng thành công",
      user: {
        id: user._id,
        name,
        email,
        role
      }
    });
  } catch (err) {
    res.status(500).json({ message: "Lỗi server khi tạo user." });
  }
};

const adminUpdateUser = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, email, role } = req.body;

    const updated = await User.findByIdAndUpdate(
      id,
      { name, email, role },
      { new: true }
    ).select("-password");

    if (!updated) return res.status(404).json({ message: "User không tồn tại." });

    res.json({ message: "Cập nhật user thành công.", user: updated });
  } catch (err) {
    res.status(500).json({ message: "Lỗi server khi cập nhật user." });
  }
};

const adminResetPassword = async (req, res) => {
  try {
    const { id } = req.params;
    const { newPassword } = req.body;

    const hashed = await bcrypt.hash(newPassword, 10);

    const user = await User.findByIdAndUpdate(
      id,
      { password: hashed },
      { new: true }
    );

    if (!user) return res.status(404).json({ message: "User không tồn tại." });

    res.json({ message: "Reset mật khẩu thành công." });
  } catch (err) {
    res.status(500).json({ message: "Lỗi khi reset mật khẩu." });
  }
};

const adminDeleteUser = async (req, res) => {
  try {
    const { id } = req.params;
    const user = await User.findById(id);
    if (!user) return res.status(404).json({ message: "User không tồn tại." });

    if (user.role === "student") {
      // Xóa Enrollment và Submission của student
      await Enrollment.deleteMany({ student: id });
      await Submission.deleteMany({ student: id });
    } else if (user.role === "teacher") {
      // Tìm tất cả khóa học do teacher tạo
      const courses = await Course.find({ teacher: id });

      for (const course of courses) {
        // Lấy tất cả module của course
        const modules = await Module.find({ course: course._id });

        for (const module of modules) {
          // Xóa các Scorm liên quan
          await Scorm.deleteMany({ module: module._id });

          // Xóa các Quiz và Submission liên quan
          const quizzes = await Quiz.find({ module: module._id });
          for (const quiz of quizzes) {
            await Submission.deleteMany({ quiz: quiz._id });
          }
          await Quiz.deleteMany({ module: module._id });

          // Xóa Lesson liên quan
          await Lesson.deleteMany({ module: module._id });
        }

        // Xóa Module
        await Module.deleteMany({ course: course._id });

        // Xóa Course
        await Course.findByIdAndDelete(course._id);
      }

    }

    await User.findByIdAndDelete(id);

    res.json({ message: "Xóa user thành công." });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Lỗi server khi xóa user." });
  }
};

const getAdminOverview = async (req, res) => {
  try {
    // 1️⃣ Tổng số khóa học
    const totalCourses = await Course.countDocuments();

    // 2️⃣ Tổng số giảng viên
    const totalTeachers = await User.countDocuments({ role: "teacher" });

    // 3️⃣ Tổng số học viên
    const totalStudents = await User.countDocuments({ role: "student" });

    // 4️⃣ Tổng số bài học
    const allModules = await Module.find().populate("lessons");
    const totalLessons = allModules.reduce((sum, mod) => sum + mod.lessons.length, 0);

    // 5️⃣ Tổng số quiz
    const totalQuizzes = await Quiz.countDocuments();

    // 6️⃣ Thống kê theo khóa học
    const courses = await Course.find()
      .populate({
        path: "modules",
        populate: [
          { path: "lessons" },
          { path: "quizzes" }
        ]
      })
      .populate("teacher", "name")
      .populate("major", "name");

    const coursesStats = [];

    for (const course of courses) {
      const lessons = course.modules.flatMap(m => m.lessons);
      const quizzes = course.modules.flatMap(m => m.quizzes);

      const enrollments = await Enrollment.find({ course: course._id });
      const studentsCount = enrollments.length;

      // Lấy tất cả submissions của quiz trong course
      const quizIds = quizzes.map(q => q._id);
      const submissions = await Submission.find({ quiz: { $in: quizIds } });

      const avgScore = submissions.length
        ? submissions.reduce((a, s) => a + s.score, 0) / submissions.length
        : 0;

      const highestScore = submissions.length
        ? Math.max(...submissions.map(s => s.score))
        : 0;

      coursesStats.push({
        courseId: course._id,
        title: course.title,
        major: course.major?.name || "",
        teacher: course.teacher?.name || "",
        studentsCount,
        lessonsCount: lessons.length,
        quizzesCount: quizzes.length,
        averageScore: Number(avgScore.toFixed(2)),
        highestScore: Number(highestScore.toFixed(2))
      });
    }

    res.json({
      totalCourses,
      totalTeachers,
      totalStudents,
      totalLessons,
      totalQuizzes,
      courses: coursesStats
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Lỗi server khi lấy AdminOverview." });
  }
};

module.exports = {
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
  adminDeleteUser, getAdminOverview
};
