const Module = require("../models/Module");
const Course = require("../models/Course");
const Lesson = require("../models/Lesson");
const Quiz = require("../models/Quiz");
const Scorm = require("../models/Scorm");
const mongoose = require("mongoose");
// Tạo module mới
const createModule = async (req, res) => {
  try {
    const { course, title, description, order } = req.body;
    if (!course || !title) {
      return res.status(400).json({message: "Vui lòng nhập đầy đủ thông tin module." });
    }
    const newModule = await Module.create({
      course,
      title,
      description: description || "",
      order: order ?? 0,
    });

    // Thêm module vào khóa học
    await Course.findByIdAndUpdate(course, { $push: { modules: newModule._id } });

    res.status(201).json({ message: "Tạo module thành công!", module: newModule });
  } catch (error) {
    console.error("Create module error:", error);
    res.status(500).json({ message: "Lỗi server khi tạo module." });
  }
};

//  Lấy danh sách module theo course
const getModulesByCourse = async (req, res) => {
  try {
    const { courseId } = req.params;
    const modules = await Module.find({ course: courseId })
      .sort({ order: 1 })
      .populate("lessons quizzes scorms");
    res.status(200).json(modules);
  } catch (error) {
    console.error("Get modules error:", error);
    res.status(500).json({ message: "Lỗi server khi lấy danh sách module." });
  }
};

// Cập nhật module
const updateModule = async (req, res) => {
  try {
    const { id } = req.params;
    const { title, description, order } = req.body;

    const updatedModule = await Module.findByIdAndUpdate(
      id,
      { title, description, order },
      { new: true }
    );

    if (!updatedModule) {
      return res.status(404).json({ message: "Không tìm thấy module để cập nhật." });
    }

    res.status(200).json({ message: "Cập nhật module thành công!", module: updatedModule });
  } catch (error) {
    console.error("Update module error:", error);
    res.status(500).json({ message: "Lỗi server khi cập nhật module." });
  }
};

//  Xóa module
const deleteModule = async (req, res) => {
  try {
    const { id } = req.params;
    const module = await Module.findById(id);
    if (!module) return res.status(404).json({ message: "Không tìm thấy module để xóa." });

    // Xóa toàn bộ bài học liên quan
    await Lesson.deleteMany({ module: id });
     // 🟡 Xóa toàn bộ quiz liên quan
    await Quiz.deleteMany({ module: id });

    // 🔵 Xóa toàn bộ SCORM liên quan
    await Scorm.deleteMany({ module: id });
    // Xóa module khỏi khóa học
    await Course.findByIdAndUpdate(module.course, { $pull: { modules: id } });
    // Xóa module
    await Module.findByIdAndDelete(id);
    res.status(200).json({ message: "Đã xóa module và các bài học liên quan thành công." });
  } catch (error) {
    console.error("Delete module error:", error);
    res.status(500).json({ message: "Lỗi server khi xóa module." });
  }
};

// Lấy module theo ID
const getModuleById = async (req, res) => {
  try {
    const { id } = req.params;
    const module = await Module.findById(id).populate("lessons quizzes scorms");
    if (!module) return res.status(404).json({ message: "Không tìm thấy module." });
    res.status(200).json(module);
  } catch (error) {
    console.error("Get module by ID error:", error);
    res.status(500).json({ message: "Lỗi server khi lấy module." });
  }
};

// Cập nhật thứ tự module
const reorderModules = async (req, res) => {
  try {
    const { modules } = req.body;

    console.log("📦 Dữ liệu nhận từ frontend:", modules);

    if (!modules || !Array.isArray(modules)) {
      return res.status(400).json({ message: "Dữ liệu không hợp lệ." });
    }

    // Kiểm tra từng module ID
    for (const mod of modules) {
      if (!mongoose.Types.ObjectId.isValid(mod._id)) {
        console.log("❌ Module ID không hợp lệ:", mod._id);
        return res.status(400).json({ message: `ID không hợp lệ: ${mod._id}` });
      }
    }

    // Cập nhật song song
    const results = await Promise.all(
      modules.map(async (mod) => {
        return await Module.findByIdAndUpdate(
          mod._id,
          { order: mod.order },
          { new: true }
        );
      })
    );

    console.log("✅ Kết quả cập nhật:", results);

    res.status(200).json({
      message: "Cập nhật thứ tự module thành công!",
      updated: results,
    });
  } catch (error) {
    console.error("❌ Reorder modules error:", error.message);
    console.error(error.stack);
    res
      .status(500)
      .json({ message: "Lỗi server khi cập nhật thứ tự module.", error: error.message });
  }
};



module.exports = {
  createModule,
  getModulesByCourse,
  getModuleById,
  updateModule,
  deleteModule,
  reorderModules,
};
