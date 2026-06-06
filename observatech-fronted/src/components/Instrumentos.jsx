import React, { useEffect, useState } from "react";
import {
  createInstrumento,
  deleteInstrumento,
  getInstrumentos,
  uploadPdf,
  updateInstrumento,
} from "../services/api";

function Instrumentos() {
  const [instrumentos, setInstrumentos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({
    titulo: "",
    tipo: "entrevista",
    objetivo: "",
    preguntas: [],
    pdf_url: "",
  });
  const handlePdfUpload = async (file) => {
    if (!file) return;
    try {
      const res = await uploadPdf(file);
      setForm((prev) => ({ ...prev, pdf_url: res.data.fileUrl }));
      alert("PDF cargado con éxito");
    } catch (error) {
      alert("No se pudo subir el PDF");
    }
  };

  const [preguntaTexto, setPreguntaTexto] = useState("");

  const cargar = async () => {
    try {
      const res = await getInstrumentos();
      setInstrumentos(Array.isArray(res.data) ? res.data : []);
    } catch (error) {
      alert("No se pudieron cargar los instrumentos");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    cargar();
  }, []);

  const onChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const agregarPregunta = () => {
    const texto = preguntaTexto.trim();
    if (!texto) return;
    setForm((prev) => ({ ...prev, preguntas: [...prev.preguntas, texto] }));
    setPreguntaTexto("");
  };

  const quitarPregunta = (indice) => {
    setForm((prev) => ({
      ...prev,
      preguntas: prev.preguntas.filter((_, i) => i !== indice),
    }));
  };

  const limpiar = () => {
    setForm({
      titulo: "",
      tipo: "entrevista",
      objetivo: "",
      preguntas: [],
      pdf_url: "",
    });
    setPreguntaTexto("");
  };

  const guardar = async (e) => {
    e.preventDefault();
    if (!form.titulo.trim()) {
      alert("El título es obligatorio.");
      return;
    }
    if (form.preguntas.length === 0) {
      alert("Agrega al menos una pregunta.");
      return;
    }

    try {
      if (form.id) {
        await updateInstrumento(form.id, form);
        alert("Instrumento actualizado");
      } else {
        await createInstrumento(form);
        alert("Instrumento creado");
      }
      limpiar();
      await cargar();
    } catch (error) {
      alert("No se pudo guardar el instrumento");
    }
  };

  const editar = (instrumento) => {
    setForm({
      ...instrumento,
      preguntas: Array.isArray(instrumento.preguntas) ? instrumento.preguntas : [],
    });
  };

  const eliminar = async (id) => {
    if (!window.confirm("¿Eliminar instrumento?")) return;
    try {
      await deleteInstrumento(id);
      await cargar();
    } catch (error) {
      alert("No se pudo eliminar el instrumento");
    }
  };

  if (loading) return <p>Cargando instrumentos...</p>;

  return (
    <div>
      <h2>Instrumentos</h2>
      <form onSubmit={guardar}>
        <input
          type="text"
          name="titulo"
          placeholder="Título del instrumento"
          value={form.titulo}
          onChange={onChange}
          required
        />
        <select name="tipo" value={form.tipo} onChange={onChange}>
          <option value="entrevista">Entrevista</option>
          <option value="encuesta">Encuesta</option>
          <option value="formulario">Formulario</option>
        </select>
        <textarea
          name="objetivo"
          placeholder="Objetivo del instrumento"
          value={form.objetivo}
          onChange={onChange}
        />
        <input
          type="file"
          accept="application/pdf"
          onChange={(e) => handlePdfUpload(e.target.files?.[0])}
        />
        {form.pdf_url ? (
          <a href={`http://localhost:3000${form.pdf_url}`} target="_blank" rel="noreferrer">
            Ver PDF cargado
          </a>
        ) : null}

        <input
          type="text"
          placeholder="Nueva pregunta"
          value={preguntaTexto}
          onChange={(e) => setPreguntaTexto(e.target.value)}
        />
        <button type="button" onClick={agregarPregunta}>
          Agregar pregunta
        </button>
        <button type="button" className="btn-danger" onClick={limpiar}>
          Limpiar
        </button>
        <button type="submit">{form.id ? "Actualizar" : "Crear"}</button>
      </form>

      {form.preguntas.length > 0 && (
        <ul>
          {form.preguntas.map((pregunta, i) => (
            <li key={`${pregunta}-${i}`}>
              <span>{i + 1}. {pregunta}</span>
              <button type="button" className="btn-danger" onClick={() => quitarPregunta(i)}>
                Quitar
              </button>
            </li>
          ))}
        </ul>
      )}

      {instrumentos.length === 0 ? (
        <p>No hay instrumentos creados.</p>
      ) : (
        <ul>
          {instrumentos.map((item) => (
            <li key={item.id}>
              <div>
                <strong>{item.titulo}</strong> ({item.tipo})
                <div>{item.objetivo}</div>
                <div>Preguntas: {Array.isArray(item.preguntas) ? item.preguntas.length : 0}</div>
                {item.pdf_url ? (
                  <a href={`http://localhost:3000${item.pdf_url}`} target="_blank" rel="noreferrer">
                    Abrir PDF
                  </a>
                ) : null}
              </div>
              <div>
                <button type="button" onClick={() => editar(item)}>Editar</button>
                <button type="button" className="btn-danger" onClick={() => eliminar(item.id)}>
                  Eliminar
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default Instrumentos;
