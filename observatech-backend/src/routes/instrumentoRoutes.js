const express = require("express");
const router = express.Router();
const instrumentoController = require("../controllers/instrumentoController");

router.get("/instrumentos", instrumentoController.getInstrumentos);
router.post("/instrumentos", instrumentoController.createInstrumento);
router.put("/instrumentos/:id", instrumentoController.updateInstrumento);
router.delete("/instrumentos/:id", instrumentoController.deleteInstrumento);

module.exports = router;
