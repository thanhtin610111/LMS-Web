const Course = require("../models/Course");
const Module = require("../models/Module");
const Lesson = require("../models/Lesson");
const Quiz = require("../models/Quiz");
const Scorm = require("../models/Scorm");
const Major = require("../models/Major");

// ✅ Tạo khóa học
const createCourse = async (req, res) => {
  try {
    const { title, description, teacher, major } = req.body;

    if (!title || !teacher)
      return res.status(400).json({ message: "Vui lòng nhập đầy đủ thông tin." });

    // Kiểm tra major hợp lệ
    if (major) {
      const foundMajor = await Major.findById(major);
      if (!foundMajor) return res.status(400).json({ message: "Ngành học không hợp lệ." });
    }

    // Thumbnail: nếu có file upload
    let thumbnail;
    if (req.file) {
      thumbnail = `http://localhost:5002/uploads/${req.file.filename}`;
    }

    const newCourse = await Course.create({
      title: title.trim(),
      description: description?.trim() || "",
      teacher,
      major: major || null,
      thumbnail, // undefined → Mongoose dùng default
    });

    res.status(201).json({
      message: "Tạo khóa học thành công!",
      course: newCourse,
    });
  } catch (error) {
    console.error("❌ Create course error:", error);
    res.status(500).json({ message: "Lỗi server khi tạo khóa học." });
  }
};

// ✅ Lấy danh sách khóa học
const getAllCourses = async (req, res) => {
  try {
    const courses = await Course.find()
      .populate("teacher", "name email role")
      .populate("major", "name") 
      .sort({ createdAt: -1 });

    res.status(200).json(courses);
  } catch (error) {
    console.error("❌ Get all courses error:", error);
    res.status(500).json({ message: "Lỗi server khi lấy danh sách khóa học." });
  }
};

// ✅ Lấy chi tiết khóa học
const getCourseById = async (req, res) => {
  try {
    const course = await Course.findById(req.params.id)
      .populate("teacher", "name email")
      .populate("major", "name description")
      .populate({
        path: "modules",
        populate: { path: "lessons" },
      });

    if (!course)
      return res.status(404).json({ message: "Không tìm thấy khóa học." });

    res.status(200).json(course);
  } catch (error) {
    console.error("❌ Get course by ID error:", error);
    res.status(500).json({ message: "Lỗi server khi lấy khóa học." });
  }
};

// ✅ Cập nhật khóa học
const updateCourse = async (req, res) => {
  try {
    const { title, description, major } = req.body;

    const updateData = { title, description };

    // Nếu có thumbnail mới
    if (req.file) {
      updateData.thumbnail = `http://localhost:5002/uploads/${req.file.filename}`;
    }

    // Nếu có major
    if (major) {
      const foundMajor = await Major.findById(major);
      if (!foundMajor)
        return res.status(400).json({ message: "Ngành học không hợp lệ." });
      updateData.major = major;
    }

    const updatedCourse = await Course.findByIdAndUpdate(
      req.params.id,
      updateData,
      { new: true }
    )
      .populate("teacher", "name email")
      .populate("major", "name")
      .populate({
        path: "modules",
        populate: { path: "lessons" },
      });

    if (!updatedCourse)
      return res.status(404).json({ message: "Không tìm thấy khóa học." });

    res.status(200).json({
      message: "Cập nhật khóa học thành công!",
      course: updatedCourse,
    });
  } catch (error) {
    console.error("❌ Update course error:", error);
    res.status(500).json({ message: "Lỗi server khi cập nhật khóa học." });
  }
};

// ✅ Xóa khóa học và toàn bộ dữ liệu liên quan
const deleteCourse = async (req, res) => {
  try {
    const course = await Course.findById(req.params.id).populate("modules");
    if (!course)
      return res.status(404).json({ message: "Không tìm thấy khóa học để xóa." });

    // Xóa toàn bộ module, lesson, quiz, scorm liên quan
    for (const module of course.modules) {
      await Lesson.deleteMany({ module: module._id });
      await Quiz.deleteMany({ module: module._id });
      await Scorm.deleteMany({ module: module._id });
      await Module.findByIdAndDelete(module._id);
    }

    await Course.findByIdAndDelete(req.params.id);

    res.status(200).json({ message: "Đã xóa toàn bộ khóa học và dữ liệu liên quan!" });
  } catch (error) {
    console.error("❌ Delete course cascade error:", error);
    res.status(500).json({ message: "Lỗi server khi xóa khóa học." });
  }
};

// ✅ Upload thumbnail
const uploadThumbnail = async (req, res) => {
  try {
    if (!req.file)
      return res.status(400).json({ message: "Không có file được upload." });

    const filePath = `http://localhost:5002/uploads/${req.file.filename}`;

    const course = await Course.findByIdAndUpdate(
      req.params.id,
      { thumbnail: filePath },
      { new: true }
    );

    if (!course)
      return res.status(404).json({ message: "Không tìm thấy khóa học." });

    res.status(200).json({
      message: "Cập nhật thumbnail thành công!",
      course,
    });
  } catch (error) {
    console.error("❌ Upload thumbnail error:", error);
    res.status(500).json({ message: "Lỗi server khi upload thumbnail." });
  }
};

// ✅ Xóa thumbnail
const deleteCourseThumbnail = async (req, res) => {
  try {
    const course = await Course.findById(req.params.id);
    if (!course)
      return res.status(404).json({ message: "Không tìm thấy khóa học." });

    course.thumbnail = "";
    await course.save();

    res.json({ message: "Đã xóa ảnh thumbnail thành công!" });
  } catch (error) {
    console.error("❌ Delete thumbnail error:", error);
    res.status(500).json({ message: "Lỗi khi xóa ảnh thumbnail." });
  }
};

module.exports = {
  createCourse,
  getAllCourses,
  getCourseById,
  updateCourse,
  deleteCourse,
  uploadThumbnail,
  deleteCourseThumbnail,
};
