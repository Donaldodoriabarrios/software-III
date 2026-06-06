import React, { useEffect, useState } from "react";
import API from "../services/api";
import { createCalificacion, uploadPdf } from "../services/api";

function Evaluaciones() {
  const [evaluaciones, setEvaluaciones] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [nuevaEvaluacion, setNuevaEvaluacion] = useState({
    titulo: "",
    tipo: "diagnostica",
    descripcion: "",
    preguntas: [],
    pdf_url: "",
  });
  const [nuevaPregunta, setNuevaPregunta] = useState({
    enunciado: "",
    opciones: "",
    respuestaCorrecta: 0,
  });
  const [evaluacionActiva, setEvaluacionActiva] = useState(null);
  const [respuestas, setRespuestas] = useState({});
  const [resultado, setResultado] = useState(null);

  const fetchEvaluaciones = async () => {
    try {
      const res = await API.get("/evaluaciones");
      setEvaluaciones(Array.isArray(res.data) ? res.data : []);
      setError("");
    } catch (err) {
      console.error("Error al obtener evaluaciones:", err);
      setError("No fue posible cargar las evaluaciones.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEvaluaciones();
  }, []);

  const handleChange = (e) => {
    setNuevaEvaluacion({ ...nuevaEvaluacion, [e.target.name]: e.target.value });
  };

  const handlePreguntaChange = (e) => {
    setNuevaPregunta({ ...nuevaPregunta, [e.target.name]: e.target.value });
  };

  const agregarPregunta = () => {
    const opcionesLimpias = nuevaPregunta.opciones
      .split("\n")
      .map((o) => o.trim())
      .filter(Boolean);

    if (!nuevaPregunta.enunciado.trim()) {
      alert("Escribe el enunciado de la pregunta.");
      return;
    }
    if (opcionesLimpias.length < 2) {
      alert("Cada pregunta debe tener al menos 2 opciones.");
      return;
    }
    const indiceCorrecto = Number(nuevaPregunta.respuestaCorrecta);
    if (indiceCorrecto < 0 || indiceCorrecto >= opcionesLimpias.length) {
      alert("El índice de respuesta correcta no es válido.");
      return;
    }

    const pregunta = {
      id: Date.now(),
      enunciado: nuevaPregunta.enunciado.trim(),
      opciones: opcionesLimpias,
      respuestaCorrecta: indiceCorrecto,
    };

    setNuevaEvaluacion((prev) => ({
      ...prev,
      preguntas: [...(prev.preguntas || []), pregunta],
    }));
    setNuevaPregunta({ enunciado: "", opciones: "", respuestaCorrecta: 0 });
  };

  const eliminarPregunta = (id) => {
    setNuevaEvaluacion((prev) => ({
      ...prev,
      preguntas: (prev.preguntas || []).filter((p) => p.id !== id),
    }));
  };

  const resetFormulario = () => {
    setNuevaEvaluacion({
      titulo: "",
      tipo: "diagnostica",
      descripcion: "",
      preguntas: [],
      pdf_url: "",
    });
  const handlePdfUpload = async (file) => {
    if (!file) return;
    try {
      const res = await uploadPdf(file);
      setNuevaEvaluacion((prev) => ({ ...prev, pdf_url: res.data.fileUrl }));
      alert("PDF cargado con éxito");
    } catch (error) {
      alert("No se pudo subir el PDF");
    }
  };

    setNuevaPregunta({ enunciado: "", opciones: "", respuestaCorrecta: 0 });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        ...nuevaEvaluacion,
        preguntas: (nuevaEvaluacion.preguntas || []).map((p) => ({
          enunciado: p.enunciado,
          opciones: p.opciones,
          respuestaCorrecta: Number(p.respuestaCorrecta),
        })),
      };

      if (nuevaEvaluacion.id) {
        await API.put(`/evaluaciones/${nuevaEvaluacion.id}`, payload);
        alert("Evaluación actualizada con éxito");
      } else {
        await API.post("/evaluaciones", payload);
        alert("Evaluación creada con éxito");
      }
      resetFormulario();
      await fetchEvaluaciones();
    } catch (err) {
      console.error("Error al guardar evaluación:", err);
      alert("No se pudo guardar la evaluación.");
    }
  };

  const handleEdit = (evaluacion) => {
    setNuevaEvaluacion({
      ...evaluacion,
      preguntas: Array.isArray(evaluacion.preguntas) ? evaluacion.preguntas : [],
    });
    setEvaluacionActiva(null);
    setResultado(null);
    setRespuestas({});
  };

  const handleDelete = async (id) => {
    if (!window.confirm("¿Seguro que deseas eliminar esta evaluación?")) return;
    try {
      await API.delete(`/evaluaciones/${id}`);
      alert("Evaluación eliminada");
      await fetchEvaluaciones();
    } catch (err) {
      console.error("Error al eliminar evaluación:", err);
      alert("No se pudo eliminar la evaluación.");
    }
  };

  const iniciarEvaluacion = (evaluacion) => {
    const preguntas = Array.isArray(evaluacion.preguntas) ? evaluacion.preguntas : [];
    if (preguntas.length === 0) {
      alert("Esta evaluación no tiene preguntas configuradas.");
      return;
    }
    setEvaluacionActiva(evaluacion);
    setRespuestas({});
    setResultado(null);
  };

  const seleccionarRespuesta = (indicePregunta, indiceOpcion) => {
    setRespuestas((prev) => ({ ...prev, [indicePregunta]: indiceOpcion }));
  };

  const enviarEvaluacion = () => {
    const preguntas = evaluacionActiva?.preguntas || [];
    if (!preguntas.length) return;

    const sinResponder = preguntas.some((_, i) => respuestas[i] === undefined);
    if (sinResponder) {
      alert("Debes responder todas las preguntas antes de enviar.");
      return;
    }

    let correctas = 0;
    preguntas.forEach((p, i) => {
      if (Number(respuestas[i]) === Number(p.respuestaCorrecta)) {
        correctas += 1;
      }
    });

    const total = preguntas.length;
    const porcentaje = Math.round((correctas / total) * 100);
    const payload = { correctas, total, porcentaje };
    setResultado(payload);

    const authUser = JSON.parse(localStorage.getItem("authUser") || "{}");
    createCalificacion({
      evaluacion_id: evaluacionActiva.id,
      usuario_email: authUser.email || "anonimo@observatech.edu.co",
      ...payload,
      respuestas,
    }).catch(() => {
      console.error("No se pudo guardar la calificación");
    });
  };

  if (loading) return <p>Cargando evaluaciones...</p>;

  return (
    <div>
      <h2>Evaluaciones</h2>

      {error ? <p>{error}</p> : null}

      <form onSubmit={handleSubmit}>
        <input
          type="text"
          name="titulo"
          placeholder="Título de la evaluación"
          value={nuevaEvaluacion.titulo}
          onChange={handleChange}
          required
        />
        <select name="tipo" value={nuevaEvaluacion.tipo} onChange={handleChange}>
          <option value="diagnostica">Diagnóstica</option>
          <option value="final">Final</option>
          <option value="autoevaluacion">Autoevaluación</option>
        </select>
        <textarea
          name="descripcion"
          placeholder="Descripción breve"
          value={nuevaEvaluacion.descripcion}
          onChange={handleChange}
          required
        />
        <input
          type="file"
          accept="application/pdf"
          onChange={(e) => handlePdfUpload(e.target.files?.[0])}
        />
        {nuevaEvaluacion.pdf_url ? (
          <a href={`http://localhost:3000${nuevaEvaluacion.pdf_url}`} target="_blank" rel="noreferrer">
            Ver PDF cargado
          </a>
        ) : null}
        <textarea
          name="enunciado"
          placeholder="Enunciado de pregunta (ej. ¿Cuál es la capital de Colombia?)"
          value={nuevaPregunta.enunciado}
          onChange={handlePreguntaChange}
        />
        <textarea
          name="opciones"
          placeholder={"Opciones (una por línea)\nBogotá\nMedellín\nCali"}
          value={nuevaPregunta.opciones}
          onChange={handlePreguntaChange}
        />
        <input
          type="number"
          min="0"
          name="respuestaCorrecta"
          placeholder="Índice correcta (0,1,2...)"
          value={nuevaPregunta.respuestaCorrecta}
          onChange={handlePreguntaChange}
        />
        <button type="button" onClick={agregarPregunta}>
          Agregar pregunta
        </button>
        <button type="button" onClick={resetFormulario} className="btn-danger">
          Limpiar
        </button>
        <button type="submit">
          {nuevaEvaluacion.id ? "Actualizar evaluación" : "Crear evaluación"}
        </button>
      </form>

      {(nuevaEvaluacion.preguntas || []).length > 0 && (
        <ul>
          {nuevaEvaluacion.preguntas.map((p, idx) => (
            <li key={p.id || idx}>
              <div>
                <strong>{idx + 1}. {p.enunciado}</strong>
                <div>Opciones: {(p.opciones || []).join(" | ")}</div>
              </div>
              <button
                type="button"
                className="btn-danger"
                onClick={() => eliminarPregunta(p.id)}
              >
                Quitar
              </button>
            </li>
          ))}
        </ul>
      )}

      {evaluaciones.length === 0 ? (
        <p>No hay evaluaciones registradas.</p>
      ) : (
        <ul>
          {evaluaciones.map((e) => (
            <li key={e.id}>
              <div>
                <strong>{e.titulo}</strong> ({e.tipo}) - {e.descripcion}
                <div>Preguntas: {Array.isArray(e.preguntas) ? e.preguntas.length : 0}</div>
                {e.pdf_url ? (
                  <a href={`http://localhost:3000${e.pdf_url}`} target="_blank" rel="noreferrer">
                    Abrir PDF
                  </a>
                ) : null}
              </div>
              <div>
                <button type="button" onClick={() => iniciarEvaluacion(e)}>Realizar</button>
                <button type="button" onClick={() => handleEdit(e)}>Editar</button>
                <button type="button" className="btn-danger" onClick={() => handleDelete(e.id)}>Eliminar</button>
              </div>
            </li>
          ))}
        </ul>
      )}

      {evaluacionActiva && (
        <div className="glass-panel">
          <h2>Realizar: {evaluacionActiva.titulo}</h2>
          <p>{evaluacionActiva.descripcion}</p>

          <ul>
            {(evaluacionActiva.preguntas || []).map((pregunta, i) => (
              <li key={i}>
                <div>
                  <strong>{i + 1}. {pregunta.enunciado}</strong>
                  <div>
                    {(pregunta.opciones || []).map((opcion, j) => (
                      <label key={j} style={{ display: "block", marginTop: "8px" }}>
                        <input
                          type="radio"
                          name={`pregunta-${i}`}
                          checked={Number(respuestas[i]) === j}
                          onChange={() => seleccionarRespuesta(i, j)}
                        />{" "}
                        {opcion}
                      </label>
                    ))}
                  </div>
                </div>
              </li>
            ))}
          </ul>

          <div style={{ display: "flex", gap: "8px" }}>
            <button type="button" onClick={enviarEvaluacion}>Enviar evaluación</button>
            <button
              type="button"
              className="btn-danger"
              onClick={() => {
                setEvaluacionActiva(null);
                setResultado(null);
                setRespuestas({});
              }}
            >
              Cerrar
            </button>
          </div>

          {resultado && (
            <p>
              Resultado: {resultado.correctas}/{resultado.total} correctas ({resultado.porcentaje}%)
            </p>
          )}
        </div>
      )}
    </div>
  );
}

export default Evaluaciones;
