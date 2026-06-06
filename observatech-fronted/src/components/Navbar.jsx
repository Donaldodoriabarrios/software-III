import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import {
  Users,
  BookOpen,
  CheckSquare,
  LogOut,
  BarChart3,
  Sun,
  Moon,
  FileText,
  Sparkles,
  GraduationCap,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import './Navbar.css';

const Navbar = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [theme, setTheme] = useState(localStorage.getItem('ui-theme') || 'dark');

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('ui-theme', theme);
  }, [theme]);

  if (location.pathname === '/' || location.pathname === '/login') return null;

  const handleLogout = () => {
    localStorage.clear();
    sessionStorage.clear();
    navigate('/login');
  };

  const toggleTheme = () => {
    setTheme((current) => (current === 'dark' ? 'light' : 'dark'));
  };

  const authUser = JSON.parse(localStorage.getItem('authUser') || '{}');
  const userLabel = authUser?.email || 'usuario@observatech.edu.co';

  return (
    <nav className="main-nav">
      <div className="nav-header">
        <div className="nav-brand">
          <GraduationCap size={18} />
          OBSERVA<span>TECH</span>
        </div>
        <p className="nav-subtitle">Campus Virtual OVA</p>
      </div>

      <div className="nav-links">
        <NavLink to="/usuarios" className="nav-item"><Users size={16}/> USUARIOS</NavLink>
        <NavLink to="/narrativas" className="nav-item"><BookOpen size={16}/> NARRATIVAS</NavLink>
        <NavLink to="/instrumentos" className="nav-item"><FileText size={16}/> INSTRUMENTOS</NavLink>
        <NavLink to="/evaluaciones" className="nav-item"><CheckSquare size={16}/> EVALUACIONES</NavLink>
        <NavLink to="/asistente" className="nav-item"><Sparkles size={16}/> ASISTENTE</NavLink>
        <NavLink to="/reportes" className="nav-item"><BarChart3 size={16}/> REPORTES</NavLink>
      </div>

      <div className="nav-footer">
        <div className="nav-user-chip">{userLabel}</div>
        <button className="btn-theme" onClick={toggleTheme} type="button">
          {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
          {theme === 'dark' ? 'CLARO' : 'OSCURO'}
        </button>
        <button className="btn-logout" onClick={handleLogout}><LogOut size={16}/> SALIR</button>
      </div>
    </nav>
  );
};

export default Navbar;