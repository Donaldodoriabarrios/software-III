const express = require("express");
const router = express.Router();
const calificacionController = require("../controllers/calificacionController");

router.get("/calificaciones", calificacionController.getCalificaciones);
router.post("/calificaciones", calificacionController.createCalificacion);

module.exports = router;
