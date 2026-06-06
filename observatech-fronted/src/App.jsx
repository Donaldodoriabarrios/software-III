import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Navbar from './components/Navbar';
import Login from './components/Login';
import Usuarios from './components/Usuarios'; // Verifica la ruta
import Narrativas from './components/Narrativas';
import Evaluaciones from './components/Evaluaciones';
import Reportes from './components/Reportes'; // El nuevo componente que crearemos
import Instrumentos from './components/Instrumentos';
import AsistenteMetodo from './components/AsistenteMetodo';
import './components/App.css';

function ProtectedRoute({ children }) {
  const token = localStorage.getItem('authToken');

  if (!token) {
    return <Navigate to="/login" replace />;
  }

  return children;
}

function App() {
  return (
    <Router>
      <Navbar />
      <div className="main-content">
        <Routes>
          <Route path="/" element={<Login />} />
          <Route path="/login" element={<Login />} />
          <Route
            path="/usuarios"
            element={
              <ProtectedRoute>
                <Usuarios />
              </ProtectedRoute>
            }
          />
          <Route
            path="/narrativas"
            element={
              <ProtectedRoute>
                <Narrativas />
              </ProtectedRoute>
            }
          />
          <Route
            path="/evaluaciones"
            element={
              <ProtectedRoute>
                <Evaluaciones />
              </ProtectedRoute>
            }
          />
          <Route
            path="/reportes"
            element={
              <ProtectedRoute>
                <Reportes />
              </ProtectedRoute>
            }
          /> {/* Nueva ruta */}
          <Route
            path="/instrumentos"
            element={
              <ProtectedRoute>
                <Instrumentos />
              </ProtectedRoute>
            }
          />
          <Route
            path="/asistente"
            element={
              <ProtectedRoute>
                <AsistenteMetodo />
              </ProtectedRoute>
            }
          />
          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
      </div>
    </Router>
  );
}

export default App;
