const Lesson = require("../models/Lesson");
const Module = require("../models/Module");

// ➕ Tạo bài học trong module
const createLesson = async (req, res) => {
  try {
    const { module, title, content, videoUrl, attachment, order } = req.body;

    if (!module || !title) {
      return res.status(400).json({ message: "Thiếu thông tin bài học." });
    }

    // ✅ Tạo bài học mới
    const newLesson = await Lesson.create({
      module,
      title,
      content,
      videoUrl,
      attachment,
      order,
    });

    // ✅ Thêm ID bài học vào module cha
    await Module.findByIdAndUpdate(module, { $push: { lessons: newLesson._id } });

    return res.status(201).json({
      message: "Tạo bài học thành công!",
      lesson: newLesson,
    });
  } catch (error) {
    console.error("❌ Create lesson error:", error);
    return res.status(500).json({ message: "Lỗi server khi tạo bài học." });
  }
};

// 📖 Lấy danh sách bài học theo module
const getLessonsByModule = async (req, res) => {
  try {
    const { moduleId } = req.params;
    const lessons = await Lesson.find({ module: moduleId }).sort("order");
    return res.status(200).json(lessons);
  } catch (error) {
    console.error("❌ Get lessons error:", error);
    return res.status(500).json({ message: "Lỗi khi lấy danh sách bài học." });
  }
};

// 🔍 Lấy chi tiết bài học
const getLessonById = async (req, res) => {
  try {
    const lesson = await Lesson.findById(req.params.id).populate("module");
    if (!lesson)
      return res.status(404).json({ message: "Không tìm thấy bài học." });
    return res.status(200).json(lesson);
  } catch (error) {
    console.error("❌ Get lesson error:", error);
    return res.status(500).json({ message: "Lỗi khi lấy bài học." });
  }
};


// Cập nhật bài học (với file upload)
const updateLesson = async (req, res) => {
  try {
    const { id } = req.params;
    const { title, content, videoUrl } = req.body;

    const updateData = { title, content, videoUrl };

    // Nếu có file đính kèm (PDF, DOCX, ZIP,...)
    if (req.file) {
      updateData.attachment = `/uploads/${req.file.filename}`;
    }

    const updatedLesson = await Lesson.findByIdAndUpdate(id, updateData, { new: true });

    if (!updatedLesson)
      return res.status(404).json({ message: "Không tìm thấy bài học." });

    return res.status(200).json({
      message: "Cập nhật bài học thành công!",
      lesson: updatedLesson,
    });
  } catch (error) {
    console.error("❌ Update lesson error:", error);
    return res.status(500).json({ message: "Lỗi khi cập nhật bài học." });
  }
};


// 🗑️ Xóa bài học
const deleteLesson = async (req, res) => {
  try {
    const { id } = req.params;

    const deleted = await Lesson.findByIdAndDelete(id);
    if (!deleted)
      return res.status(404).json({ message: "Không tìm thấy bài học để xóa." });

    // ✅ Gỡ bài học ra khỏi module cha
    await Module.findByIdAndUpdate(deleted.module, {
      $pull: { lessons: deleted._id },
    });

    return res.status(200).json({ message: "Đã xóa bài học thành công." });
  } catch (error) {
    console.error("❌ Delete lesson error:", error);
    return res.status(500).json({ message: "Lỗi khi xóa bài học." });
  }
};

module.exports = {
  createLesson,
  getLessonsByModule,
  getLessonById,
  updateLesson,
  deleteLesson,
};
