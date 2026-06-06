import React, { useEffect, useState } from "react";
import API from "../services/api";

function Usuarios() {
  const [usuarios, setUsuarios] = useState([]);
  const [loading, setLoading] = useState(true);
  const [nuevoUsuario, setNuevoUsuario] = useState({
    nombre: "",
    email: "",
    password: "",
    rol: "alumno",
  });

  useEffect(() => {
    const fetchUsuarios = async () => {
      try {
        const res = await API.get("/usuarios");
        setUsuarios(res.data);
      } catch (err) {
        console.error("Error al obtener usuarios:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchUsuarios();
  }, []);

  const handleChange = (e) => {
    setNuevoUsuario({ ...nuevoUsuario, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (nuevoUsuario.id) {
        await API.put(`/usuarios/${nuevoUsuario.id}`, nuevoUsuario);
      } else {
        await API.post("/usuarios", nuevoUsuario);
      }
      setNuevoUsuario({ nombre: "", email: "", password: "", rol: "alumno" });
      const res = await API.get("/usuarios");
      setUsuarios(res.data);
    } catch (err) {
      console.error("Error al guardar:", err);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("¿Seguro que deseas eliminar este usuario?")) return;
    try {
      await API.delete(`/usuarios/${id}`);
      const res = await API.get("/usuarios");
      setUsuarios(res.data);
    } catch (err) {
      console.error("Error al eliminar usuario:", err);
      alert("No se pudo eliminar el usuario");
    }
  };

  if (loading) return <div className="glass-panel">Cargando datos...</div>;

  return (
    /* AÑADIMOS LA CLASE glass-panel PARA QUE TENGA ESTILO */
    <div className="glass-panel">
      <h2 className="section-title">GESTIÓN DE USUARIOS</h2>

      <form onSubmit={handleSubmit}>
        <input type="text" name="nombre" placeholder="Nombre" value={nuevoUsuario.nombre} onChange={handleChange} required />
        <input type="email" name="email" placeholder="Correo" value={nuevoUsuario.email} onChange={handleChange} required />
        <input type="password" name="password" placeholder="Contraseña" value={nuevoUsuario.password || ""} onChange={handleChange} required={!nuevoUsuario.id} />
        <select name="rol" value={nuevoUsuario.rol} onChange={handleChange}>
          <option value="admin">Admin</option>
          <option value="profesor">Profesor</option>
          <option value="alumno">Alumno</option>
        </select>
        <button type="submit">{nuevoUsuario.id ? "Actualizar" : "Registrar"}</button>
      </form>

      {usuarios.length === 0 ? (
        <p>No hay usuarios registrados.</p>
      ) : (
        <table className="data-table">
          <thead>
            <tr>
              <th>ID</th><th>Nombre</th><th>Email</th><th>Rol</th><th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {usuarios.map((u) => (
              <tr key={u.id}>
                <td>{u.id}</td>
                <td>{u.nombre}</td>
                <td>{u.email}</td>
                <td>{u.rol}</td>
                <td>
                  <button onClick={() => setNuevoUsuario(u)}>Editar</button>
                  <button className="btn-danger" onClick={() => handleDelete(u.id)}>Eliminar</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}

export default Usuarios;