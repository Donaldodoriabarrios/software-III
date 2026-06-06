import React, { useState } from "react";
import { recomendarMetodo } from "../services/api";

function AsistenteMetodo() {
  const [form, setForm] = useState({
    objetivo: "",
    profundidad: "media",
    tiempo: "medio",
    participantes: 10,
    requiereEstadistica: false,
  });
  const [resultado, setResultado] = useState(null);
  const [loading, setLoading] = useState(false);

  const onChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const consultar = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await recomendarMetodo({
        ...form,
        participantes: Number(form.participantes),
      });
      setResultado(res.data);
    } catch (error) {
      alert("No se pudo obtener la recomendación.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <h2>Asistente de Métodos</h2>
      <form onSubmit={consultar}>
        <textarea
          name="objetivo"
          placeholder="Objetivo de tu investigación"
          value={form.objetivo}
          onChange={onChange}
          required
        />
        <select name="profundidad" value={form.profundidad} onChange={onChange}>
          <option value="baja">Profundidad baja</option>
          <option value="media">Profundidad media</option>
          <option value="alta">Profundidad alta</option>
        </select>
        <select name="tiempo" value={form.tiempo} onChange={onChange}>
          <option value="corto">Tiempo corto</option>
          <option value="medio">Tiempo medio</option>
          <option value="largo">Tiempo largo</option>
        </select>
        <input
          type="number"
          min="1"
          name="participantes"
          value={form.participantes}
          onChange={onChange}
          placeholder="Número de participantes"
        />
        <label style={{ display: "flex", alignItems: "center", gap: "8px" }}>
          <input
            type="checkbox"
            name="requiereEstadistica"
            checked={form.requiereEstadistica}
            onChange={onChange}
          />
          Requiere análisis estadístico
        </label>
        <button type="submit" disabled={loading}>
          {loading ? "Analizando..." : "Recomendar método"}
        </button>
      </form>

      {resultado && (
        <div className="glass-panel">
          <h2>Resultado</h2>
          <p><strong>Método recomendado:</strong> {resultado.metodo}</p>
          <p>{resultado.razon}</p>
          <h3>Pasos sugeridos</h3>
          <ul>
            {Array.isArray(resultado.pasos) &&
              resultado.pasos.map((paso, i) => <li key={i}>{paso}</li>)}
          </ul>
          <p>{resultado.sugerenciaOVA}</p>
        </div>
      )}
    </div>
  );
}

export default AsistenteMetodo;
