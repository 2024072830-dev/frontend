import { Outlet, Link } from 'react-router-dom';

const DashboardLayout = () => {
  return (
    <div className="min-h-screen bg-gray-100 flex">
      {/* Menú Lateral (Sidebar) */}
      <aside className="w-64 bg-indigo-900 text-white shadow-lg p-6 hidden md:block">
        <h2 className="text-2xl font-bold mb-8">Mis Tareas</h2>
        <nav className="flex flex-col gap-4">
          <Link to="/dashboard" className="hover:text-indigo-300">🏠 Inicio</Link>
          <Link to="/dashboard/materias" className="hover:text-indigo-300">📚 Materias</Link>
          <Link to="/dashboard/periodos" className="hover:text-indigo-300">📅 Periodos</Link>
          <Link to="/dashboard/tareas" className="hover:text-indigo-300">📝 Tareas</Link>
          <Link to="/dashboard/horario" className="hover:text-indigo-300">⏰ Mi Horario</Link>
        </nav>
      </aside>

      {/* Área principal donde cargan las demás páginas */}
      <main className="flex-1 p-8 overflow-y-auto">
        <Outlet /> {/* <-- AQUÍ SE CARGAN LAS OTRAS PÁGINAS */}
      </main>
    </div>
  );
};

export default DashboardLayout;