const express = require("express");
const router = express.Router();
const uploadPdf = require("../middleware/uploadPdf");
const uploadController = require("../controllers/uploadController");

router.post("/uploads/pdf", uploadPdf.single("pdf"), uploadController.uploadPdfFile);

module.exports = router;
