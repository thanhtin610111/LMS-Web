const Scorm = require("../models/Scorm");
const Module = require("../models/Module");
const path = require("path");
const fs = require("fs");
const unzipper = require("unzipper"); // npm install unzipper

// ➕ Upload SCORM file (zip) và lưu vào module
const uploadScorm = async (req, res) => {
  try {
    const { module, title, description } = req.body;
    if (!req.file) return res.status(400).json({ message: "Không có file SCORM được upload." });
    if (!module || !title) return res.status(400).json({ message: "Thiếu thông tin SCORM." });

    const uploadPath = `http://localhost:5002/uploads/${req.file.filename}`;
    const extractedPath = path.join(__dirname, `../uploads/scorm/${req.file.filename.replace(".zip", "")}`);

    // Giải nén file zip
    await fs.createReadStream(req.file.path).pipe(unzipper.Extract({ path: extractedPath }));

    const newScorm = await Scorm.create({
      module,
      title,
      description,
      fileUrl: uploadPath,
      extractedPath,
    });

    await Module.findByIdAndUpdate(module, { $push: { scorms: newScorm._id } });

    res.status(201).json({
      message: "Upload SCORM thành công!",
      scorm: newScorm,
    });
  } catch (error) {
    console.error("❌ Upload SCORM error:", error);
    res.status(500).json({ message: "Lỗi server khi upload SCORM." });
  }
};

// 📖 Lấy tất cả SCORM của 1 module
const getScormsByModule = async (req, res) => {
  try {
    const { moduleId } = req.params;
    const scorms = await Scorm.find({ module: moduleId }).sort("order")
    res.status(200).json(scorms);
  } catch (error) {
    console.error("❌ Get SCORM error:", error);
    res.status(500).json({ message: "Lỗi khi lấy danh sách SCORM." });
  }
};

// ✏️ Cập nhật SCORM
const updateScorm = async (req, res) => {
  try {
    const { id } = req.params;
    const updated = await Scorm.findByIdAndUpdate(id, req.body, { new: true });
    if (!updated) return res.status(404).json({ message: "Không tìm thấy SCORM." });
    res.status(200).json({ message: "Cập nhật SCORM thành công!", scorm: updated });
  } catch (error) {
    console.error("❌ Update SCORM error:", error);
    res.status(500).json({ message: "Lỗi khi cập nhật SCORM." });
  }
};

// 🗑️ Xóa SCORM
const deleteScorm = async (req, res) => {
  try {
    const { id } = req.params;
    const deleted = await Scorm.findByIdAndDelete(id);
    if (!deleted) return res.status(404).json({ message: "Không tìm thấy SCORM để xóa." });

    await Module.findByIdAndUpdate(deleted.module, { $pull: { scorms: deleted._id } });
    res.status(200).json({ message: "Đã xóa SCORM thành công." });
  } catch (error) {
    console.error("❌ Delete SCORM error:", error);
    res.status(500).json({ message: "Lỗi khi xóa SCORM." });
  }
};

module.exports = {
  uploadScorm,
  getScormsByModule,
  updateScorm,
  deleteScorm,
};
