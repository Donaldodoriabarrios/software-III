import React, { useEffect, useMemo, useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { getCalificaciones } from '../services/api';
import './App.css';

const data = [
  { name: 'Observación', value: 45 },
  { name: 'Entrevista', value: 32 },
  { name: 'Encuesta', value: 28 },
];

const Reportes = () => {
  const [calificaciones, setCalificaciones] = useState([]);

  useEffect(() => {
    getCalificaciones()
      .then((res) => setCalificaciones(Array.isArray(res.data) ? res.data : []))
      .catch(() => setCalificaciones([]));
  }, []);

  const promedio = useMemo(() => {
    if (!calificaciones.length) return 0;
    const total = calificaciones.reduce((acc, item) => acc + Number(item.porcentaje || 0), 0);
    return Math.round(total / calificaciones.length);
  }, [calificaciones]);

  return (
    <div className="glass-panel">
      <h2 className="section-title">PANEL DE ESTADÍSTICAS DEL SISTEMA</h2>
      
      {/* Contenedor Grid para las tarjetas de datos */}
      <div className="dashboard-grid">
        {data.map((item, index) => (
          <div key={index} className="stat-card">
            <h3>{item.name}</h3>
            <div className="stat-value">{item.value}</div>
          </div>
        ))}
        <div className="stat-card">
          <h3>Promedio calificaciones</h3>
          <div className="stat-value">{promedio}%</div>
        </div>
      </div>

      {/* Gráfica principal */}
      <div className="chart-container" style={{ width: '100%', height: 300, marginTop: '2rem' }}>
        <ResponsiveContainer>
          <BarChart data={data}>
            <XAxis dataKey="name" stroke="#64748b" fontSize={12} tickLine={false} axisLine={false} />
            <YAxis stroke="#64748b" fontSize={12} tickLine={false} axisLine={false} />
            <Tooltip 
              contentStyle={{ backgroundColor: '#0f172a', borderColor: '#38bdf8', color: '#fff' }} 
              cursor={{fill: 'rgba(56, 189, 248, 0.05)'}}
            />
            <Bar dataKey="value" radius={[6, 6, 0, 0]}>
              {data.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={index % 2 === 0 ? '#38bdf8' : '#0ea5e9'} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      <h3 style={{ marginTop: '1.5rem' }}>Apartado de calificaciones</h3>
      {calificaciones.length === 0 ? (
        <p>Aún no hay calificaciones registradas.</p>
      ) : (
        <table className="data-table">
          <thead>
            <tr>
              <th>Evaluación</th>
              <th>Usuario</th>
              <th>Aciertos</th>
              <th>Total</th>
              <th>Porcentaje</th>
            </tr>
          </thead>
          <tbody>
            {calificaciones.map((c) => (
              <tr key={c.id}>
                <td>{c.evaluacion_titulo || `Evaluación #${c.evaluacion_id}`}</td>
                <td>{c.usuario_email}</td>
                <td>{c.correctas}</td>
                <td>{c.total}</td>
                <td>{c.porcentaje}%</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
};

export default Reportes;