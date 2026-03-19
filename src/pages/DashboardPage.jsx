import { useState, useEffect } from 'react';
import api from '../services/api';

const DashboardPage = () => {
  const [pendientes, setPendientes] = useState([]);
  const [vencidas, setVencidas] = useState([]);
  const [completadas, setCompletadas] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      
      // 🚨 OJO: Ajusta estas URLs según cómo las llamaste en tus rutas de Express (ej. routes/tareas.js)
      const [resPendientes, resVencidas, resCompletadas] = await Promise.all([
        api.get('/tareas/pendientes'),
        api.get('/tareas/vencidas'),
        api.get('/tareas/completadas')
      ]);

      setPendientes(resPendientes.data);
      setVencidas(resVencidas.data);
      setCompletadas(resCompletadas.data);
      
    } catch (error) {
      console.error("Error al cargar el dashboard:", error);
    } finally {
      setLoading(false);
    }
  };

  const formatearFecha = (fecha) => {
    if (!fecha) return '-';
    return fecha.split('T')[0];
  };

  if (loading) {
    return <div className="text-center mt-20 text-xl text-gray-600">Cargando tu resumen...</div>;
  }

  return (
    <div className="max-w-6xl mx-auto">
      <h1 className="text-3xl font-bold text-gray-800 mb-2">¡Hola! Bienvenido a tu Panel</h1>
      <p className="text-gray-600 mb-8">Aquí tienes un resumen de tu semestre.</p>

      {/* Tarjetas de Resumen (Cards) */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
        
        {/* Card Pendientes */}
        <div className="bg-white rounded-lg shadow-md p-6 border-l-4 border-yellow-500">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500 uppercase">Tareas Pendientes</p>
              <p className="text-3xl font-bold text-gray-900 mt-2">{pendientes.length}</p>
            </div>
            <div className="p-3 bg-yellow-100 rounded-full text-yellow-600">
              <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"></path>
              </svg>
            </div>
          </div>
        </div>

        {/* Card Vencidas */}
        <div className="bg-white rounded-lg shadow-md p-6 border-l-4 border-red-500">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500 uppercase">Tareas Vencidas</p>
              <p className="text-3xl font-bold text-gray-900 mt-2">{vencidas.length}</p>
            </div>
            <div className="p-3 bg-red-100 rounded-full text-red-600">
              <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"></path>
              </svg>
            </div>
          </div>
        </div>

        {/* Card Completadas */}
        <div className="bg-white rounded-lg shadow-md p-6 border-l-4 border-green-500">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500 uppercase">Tareas Completadas</p>
              <p className="text-3xl font-bold text-gray-900 mt-2">{completadas.length}</p>
            </div>
            <div className="p-3 bg-green-100 rounded-full text-green-600">
              <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path>
              </svg>
            </div>
          </div>
        </div>

      </div>

      {/* Lista Rápida de Acción */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        
        {/* Columna Izquierda: Lo Urgente */}
        <div className="bg-white rounded-lg shadow-md overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-200 bg-gray-50">
            <h3 className="text-lg font-semibold text-gray-800">Próximas a vencer</h3>
          </div>
          <ul className="divide-y divide-gray-200">
            {pendientes.length === 0 ? (
              <li className="px-6 py-4 text-gray-500 text-center">¡Todo al día! No hay tareas pendientes.</li>
            ) : (
              // Mostramos solo las primeras 5 pendientes para no saturar
              pendientes.slice(0, 5).map(tarea => (
                <li key={tarea.id_tarea} className="px-6 py-4 hover:bg-gray-50">
                  <div className="flex justify-between items-center">
                    <div>
                      <p className="text-sm font-medium text-indigo-600">{tarea.materia}</p>
                      <p className="text-base text-gray-900">{tarea.titulo}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-bold text-gray-700">{formatearFecha(tarea.fecha_entrega)}</p>
                    </div>
                  </div>
                </li>
              ))
            )}
          </ul>
        </div>

        {/* Columna Derecha: Las Vencidas (Si hay) */}
        {vencidas.length > 0 && (
          <div className="bg-white rounded-lg shadow-md overflow-hidden border border-red-200">
            <div className="px-6 py-4 border-b border-red-200 bg-red-50">
              <h3 className="text-lg font-semibold text-red-800">¡Alerta! Tareas Vencidas</h3>
            </div>
            <ul className="divide-y divide-red-100">
              {vencidas.map(tarea => (
                <li key={tarea.id_tarea} className="px-6 py-4 bg-white">
                  <div className="flex justify-between items-center">
                    <div>
                      <p className="text-sm font-medium text-red-500">{tarea.materia}</p>
                      <p className="text-base text-gray-900">{tarea.titulo}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-bold text-red-600">{formatearFecha(tarea.fecha_entrega)}</p>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        )}

      </div>
    </div>
  );
};

export default DashboardPage;