const Major = require("../models/Major");

const getMajors = async (req, res) => {
  try {
    const majors = await Major.find().sort({ name: 1 });
    res.json(majors);
  } catch (err) {
    res.status(500).json({ message: "Lỗi khi lấy danh sách ngành học!" });
  }
};

const createMajor = async (req, res) => {
  try {
    const { name } = req.body;
    if (!name) return res.status(400).json({ message: "Tên ngành học không được trống." });

    const exist = await Major.findOne({ name });
    if (exist) return res.status(400).json({ message: "Ngành học đã tồn tại." });

    const major = await Major.create({ name });
    res.status(201).json(major);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Lỗi khi tạo ngành học." });
  }
};

const deleteMajor = async (req, res) => {
  try {
    const { id } = req.params;
    const major = await Major.findById(id);
    if (!major) return res.status(404).json({ message: "Ngành học không tồn tại." });

    await Major.findByIdAndDelete(id);
    res.json({ message: "Xóa ngành học thành công!" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Lỗi khi xóa ngành học." });
  }
};

module.exports = { getMajors, createMajor,deleteMajor};
