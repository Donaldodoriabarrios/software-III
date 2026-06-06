const express = require("express");
const router = express.Router();
const asistenteController = require("../controllers/asistenteController");

router.post("/asistente/recomendar", asistenteController.getRecomendacion);

module.exports = router;
