const uploadPdfFile = (req, res) => {
  if (!req.file) {
    return res.status(400).json({ message: "No se recibió archivo PDF" });
  }

  const fileUrl = `/uploads/${req.file.filename}`;
  return res.json({
    message: "PDF subido con éxito",
    fileUrl,
    originalName: req.file.originalname,
  });
};

module.exports = { uploadPdfFile };
