const db = require("../config/db");

const parsePreguntas = (value) => {
  if (!value) return [];
  try {
    const parsed = JSON.parse(value);
    return Array.isArray(parsed) ? parsed : [];
  } catch (error) {
    return [];
  }
};

const getInstrumentos = async (req, res) => {
  try {
    const [rows] = await db.query(
      "SELECT * FROM instrumentos ORDER BY fecha_creacion DESC"
    );
    const instrumentos = rows.map((item) => ({
      ...item,
      preguntas: parsePreguntas(item.preguntas_json),
    }));
    res.json(instrumentos);
  } catch (error) {
    res.status(500).json({ message: "Error al obtener instrumentos" });
  }
};

const createInstrumento = async (req, res) => {
  const { titulo, tipo, objetivo, preguntas = [], pdf_url = null } = req.body;
  try {
    const [result] = await db.query(
      "INSERT INTO instrumentos (titulo, tipo, objetivo, preguntas_json, pdf_url) VALUES (?, ?, ?, ?, ?)",
      [
        titulo,
        tipo || "entrevista",
        objetivo || "",
        JSON.stringify(Array.isArray(preguntas) ? preguntas : []),
        pdf_url,
      ]
    );
    res.json({ message: "Instrumento creado con éxito", id: result.insertId });
  } catch (error) {
    res.status(500).json({ message: "Error al crear instrumento" });
  }
};

const updateInstrumento = async (req, res) => {
  const { id } = req.params;
  const { titulo, tipo, objetivo, preguntas = [], pdf_url = null } = req.body;
  try {
    await db.query(
      "UPDATE instrumentos SET titulo=?, tipo=?, objetivo=?, preguntas_json=?, pdf_url=? WHERE id=?",
      [
        titulo,
        tipo || "entrevista",
        objetivo || "",
        JSON.stringify(Array.isArray(preguntas) ? preguntas : []),
        pdf_url,
        id,
      ]
    );
    res.json({ message: "Instrumento actualizado con éxito" });
  } catch (error) {
    res.status(500).json({ message: "Error al actualizar instrumento" });
  }
};

const deleteInstrumento = async (req, res) => {
  const { id } = req.params;
  try {
    await db.query("DELETE FROM instrumentos WHERE id=?", [id]);
    res.json({ message: "Instrumento eliminado con éxito" });
  } catch (error) {
    res.status(500).json({ message: "Error al eliminar instrumento" });
  }
};

module.exports = {
  getInstrumentos,
  createInstrumento,
  updateInstrumento,
  deleteInstrumento,
};
