import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, AuthContext } from './context/AuthContext';
import LoginPage from './pages/LoginPage.jsx';
import RegisterPage from './pages/RegisterPage.jsx';
import DashboardLayout from './pages/DashboardLayout.jsx'; // el layout con sidebar
import DashboardHome from './pages/DashboardHome.jsx'; // el home/resumen
import TareasPage from './pages/TareasPage.jsx'; // página de tareas (crearemos después)
import HorarioPage from './pages/HorarioPage.jsx';
import MateriasPage from './pages/MateriasPage.jsx';
import PeriodosPage from './pages/PeriodosPage.jsx';

import { useContext } from 'react';

function PrivateRoute({ children }) {
  const { user, loading } = useContext(AuthContext);
  if (loading) return <div className="text-center mt-20 text-2xl">Cargando...</div>;
  return user ? children : <Navigate to="/login" replace />;
}

function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          
          {/* Todas las rutas del dashboard bajo /dashboard/* */}
          <Route 
            path="/dashboard/" 
            element={
              <PrivateRoute>
                <DashboardLayout />
              </PrivateRoute>
            }
          >
            <Route index element={<DashboardHome />} /> {/* Home por default */}
            <Route path="tareas" element={<TareasPage />} />
            <Route path="horario" element={<HorarioPage />} />
            <Route path="materias" element={<MateriasPage />} />
            <Route path="periodos" element={<PeriodosPage />} />
          </Route>

          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App;