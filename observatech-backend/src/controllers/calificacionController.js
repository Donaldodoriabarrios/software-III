const db = require("../config/db");

const parseRespuestas = (value) => {
  if (!value) return {};
  try {
    return JSON.parse(value);
  } catch (error) {
    return {};
  }
};

const getCalificaciones = async (_req, res) => {
  try {
    const [rows] = await db.query(
      `SELECT c.*, e.titulo AS evaluacion_titulo
       FROM calificaciones c
       LEFT JOIN evaluaciones e ON e.id = c.evaluacion_id
       ORDER BY c.fecha_intento DESC`
    );
    const result = rows.map((row) => ({
      ...row,
      respuestas_json: parseRespuestas(row.respuestas_json),
    }));
    res.json(result);
  } catch (error) {
    res.status(500).json({ message: "Error al obtener calificaciones" });
  }
};

const createCalificacion = async (req, res) => {
  const {
    evaluacion_id,
    usuario_email,
    correctas,
    total,
    porcentaje,
    respuestas = {},
  } = req.body;

  try {
    const [result] = await db.query(
      `INSERT INTO calificaciones
      (evaluacion_id, usuario_email, correctas, total, porcentaje, respuestas_json)
      VALUES (?, ?, ?, ?, ?, ?)`,
      [
        evaluacion_id,
        usuario_email || "anonimo@observatech.edu.co",
        Number(correctas) || 0,
        Number(total) || 0,
        Number(porcentaje) || 0,
        JSON.stringify(respuestas || {}),
      ]
    );
    res.json({ message: "Calificación guardada", id: result.insertId });
  } catch (error) {
    res.status(500).json({ message: "Error al guardar calificación" });
  }
};

module.exports = { getCalificaciones, createCalificacion };
