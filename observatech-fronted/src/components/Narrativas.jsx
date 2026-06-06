import React, { useEffect, useState } from "react";
import API from "../services/api";
import { uploadPdf } from "../services/api";

function Narrativas() {
  const [narrativas, setNarrativas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [nuevaNarrativa, setNuevaNarrativa] = useState({
    titulo: "",
    contenido: "",
    autor: "",
    pdf_url: "",
  });
  const handlePdfUpload = async (file) => {
    if (!file) return;
    try {
      const res = await uploadPdf(file);
      setNuevaNarrativa((prev) => ({ ...prev, pdf_url: res.data.fileUrl }));
      alert("PDF cargado con éxito");
    } catch (error) {
      alert("No se pudo subir el PDF");
    }
  };


  const fetchNarrativas = async () => {
    try {
      const res = await API.get("/narrativas");
      setNarrativas(Array.isArray(res.data) ? res.data : []);
      setError("");
    } catch (err) {
      console.error("Error al obtener narrativas:", err);
      setError("No fue posible cargar las narrativas.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNarrativas();
  }, []);

  // Manejo de formulario
  const handleChange = (e) => {
    setNuevaNarrativa({ ...nuevaNarrativa, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (nuevaNarrativa.id) {
        // Editar narrativa
        await API.put(`/narrativas/${nuevaNarrativa.id}`, nuevaNarrativa);
        alert("Narrativa actualizada con éxito");
      } else {
        // Crear narrativa
        await API.post("/narrativas", nuevaNarrativa);
        alert("Narrativa creada con éxito");
      }
      setNuevaNarrativa({ titulo: "", contenido: "", autor: "", pdf_url: "" });
      await fetchNarrativas();
    } catch (err) {
      console.error("Error al guardar narrativa:", err);
      alert("No se pudo guardar la narrativa.");
    }
  };

  const handleEdit = (narrativa) => {
    setNuevaNarrativa(narrativa);
  };

  const handleDelete = async (id) => {
    if (!window.confirm("¿Seguro que deseas eliminar esta narrativa?")) return;
    try {
      await API.delete(`/narrativas/${id}`);
      alert("Narrativa eliminada");
      await fetchNarrativas();
    } catch (err) {
      console.error("Error al eliminar narrativa:", err);
      alert("No se pudo eliminar la narrativa.");
    }
  };

  const resetForm = () => {
    setNuevaNarrativa({ titulo: "", contenido: "", autor: "", pdf_url: "" });
  };

  if (loading) return <p>Cargando narrativas...</p>;

  return (
    <div>
      <h2>Narrativas</h2>
      {error ? <p>{error}</p> : null}

      <form onSubmit={handleSubmit}>
        <input
          type="text"
          name="titulo"
          placeholder="Título"
          value={nuevaNarrativa.titulo}
          onChange={handleChange}
          required
        />
        <textarea
          name="contenido"
          placeholder="Contenido"
          value={nuevaNarrativa.contenido}
          onChange={handleChange}
          required
        />
        <input
          type="text"
          name="autor"
          placeholder="Autor"
          value={nuevaNarrativa.autor}
          onChange={handleChange}
          required
        />
        <input
          type="file"
          accept="application/pdf"
          onChange={(e) => handlePdfUpload(e.target.files?.[0])}
        />
        {nuevaNarrativa.pdf_url ? (
          <a href={`http://localhost:3000${nuevaNarrativa.pdf_url}`} target="_blank" rel="noreferrer">
            Ver PDF cargado
          </a>
        ) : null}
        <button type="button" className="btn-danger" onClick={resetForm}>
          Limpiar
        </button>
        <button type="submit">
          {nuevaNarrativa.id ? "Actualizar Narrativa" : "Agregar Narrativa"}
        </button>
      </form>

      {narrativas.length === 0 ? (
        <p>No hay narrativas registradas.</p>
      ) : (
        <ul>
          {narrativas.map((n) => (
            <li key={n.id}>
              <div>
                <strong>{n.titulo}</strong> - {n.autor}
                <div>{n.contenido}</div>
                {n.pdf_url ? (
                  <a href={`http://localhost:3000${n.pdf_url}`} target="_blank" rel="noreferrer">
                    Abrir PDF
                  </a>
                ) : null}
              </div>
              <div>
                <button type="button" onClick={() => handleEdit(n)}>Editar</button>
                <button type="button" className="btn-danger" onClick={() => handleDelete(n.id)}>Eliminar</button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default Narrativas;
