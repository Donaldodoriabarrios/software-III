const db = require("../config/db");

const parseOpciones = (value) => {
  if (!value) return [];
  try {
    const parsed = JSON.parse(value);
    return Array.isArray(parsed) ? parsed : [];
  } catch (error) {
    return [];
  }
};

const normalizeEvaluaciones = (evaluaciones, preguntas) => {
  const preguntasPorEvaluacion = preguntas.reduce((acc, pregunta) => {
    const evaluacionId = pregunta.evaluacion_id;
    if (!acc[evaluacionId]) acc[evaluacionId] = [];
    acc[evaluacionId].push({
      id: pregunta.id,
      enunciado: pregunta.enunciado,
      opciones: parseOpciones(pregunta.opciones_json),
      respuestaCorrecta: Number(pregunta.respuesta_correcta),
    });
    return acc;
  }, {});

  return evaluaciones.map((evaluacion) => ({
    ...evaluacion,
    preguntas: preguntasPorEvaluacion[evaluacion.id] || [],
  }));
};

const getEvaluaciones = async (req, res) => {
  try {
    const [evaluaciones] = await db.query(
      "SELECT * FROM evaluaciones ORDER BY fecha_creacion DESC"
    );

    if (evaluaciones.length === 0) {
      return res.json([]);
    }

    const ids = evaluaciones.map((e) => e.id);
    const [preguntas] = await db.query(
      "SELECT * FROM evaluacion_preguntas WHERE evaluacion_id IN (?) ORDER BY id ASC",
      [ids]
    );

    res.json(normalizeEvaluaciones(evaluaciones, preguntas));
  } catch (err) {
    res.status(500).json({ message: "Error al obtener evaluaciones" });
  }
};

const createEvaluacion = async (req, res) => {
  const { titulo, tipo, descripcion, preguntas = [], pdf_url = null } = req.body;
  const connection = await db.getConnection();

  try {
    await connection.beginTransaction();

    const [result] = await connection.query(
      "INSERT INTO evaluaciones (titulo, tipo, descripcion, pdf_url) VALUES (?, ?, ?, ?)",
      [titulo, tipo || "diagnostica", descripcion || "", pdf_url]
    );

    if (Array.isArray(preguntas) && preguntas.length > 0) {
      for (const pregunta of preguntas) {
        const opciones = Array.isArray(pregunta.opciones) ? pregunta.opciones : [];
        await connection.query(
          "INSERT INTO evaluacion_preguntas (evaluacion_id, enunciado, opciones_json, respuesta_correcta) VALUES (?, ?, ?, ?)",
          [
            result.insertId,
            pregunta.enunciado || "",
            JSON.stringify(opciones),
            Number(pregunta.respuestaCorrecta) || 0,
          ]
        );
      }
    }

    await connection.commit();
    res.json({ message: "Evaluación creada con éxito", id: result.insertId });
  } catch (err) {
    await connection.rollback();
    res.status(500).json({ message: "Error al crear evaluación" });
  } finally {
    connection.release();
  }
};

const updateEvaluacion = async (req, res) => {
  const { id } = req.params;
  const { titulo, tipo, descripcion, preguntas = [], pdf_url = null } = req.body;
  const connection = await db.getConnection();

  try {
    await connection.beginTransaction();

    await connection.query(
      "UPDATE evaluaciones SET titulo=?, tipo=?, descripcion=?, pdf_url=? WHERE id=?",
      [titulo, tipo || "diagnostica", descripcion || "", pdf_url, id]
    );
    await connection.query("DELETE FROM evaluacion_preguntas WHERE evaluacion_id=?", [
      id,
    ]);

    if (Array.isArray(preguntas) && preguntas.length > 0) {
      for (const pregunta of preguntas) {
        const opciones = Array.isArray(pregunta.opciones) ? pregunta.opciones : [];
        await connection.query(
          "INSERT INTO evaluacion_preguntas (evaluacion_id, enunciado, opciones_json, respuesta_correcta) VALUES (?, ?, ?, ?)",
          [
            id,
            pregunta.enunciado || "",
            JSON.stringify(opciones),
            Number(pregunta.respuestaCorrecta) || 0,
          ]
        );
      }
    }

    await connection.commit();
    res.json({ message: "Evaluación actualizada con éxito" });
  } catch (err) {
    await connection.rollback();
    res.status(500).json({ message: "Error al actualizar evaluación" });
  } finally {
    connection.release();
  }
};

const deleteEvaluacion = async (req, res) => {
  const { id } = req.params;
  const connection = await db.getConnection();

  try {
    await connection.beginTransaction();
    await connection.query("DELETE FROM evaluacion_preguntas WHERE evaluacion_id=?", [
      id,
    ]);
    await connection.query("DELETE FROM evaluaciones WHERE id=?", [id]);
    await connection.commit();
    res.json({ message: "Evaluación eliminada con éxito" });
  } catch (err) {
    await connection.rollback();
    res.status(500).json({ message: "Error al eliminar evaluación" });
  } finally {
    connection.release();
  }
};

module.exports = {
  getEvaluaciones,
  createEvaluacion,
  updateEvaluacion,
  deleteEvaluacion,
};

