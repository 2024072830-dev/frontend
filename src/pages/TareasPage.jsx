import { useState, useEffect } from 'react';
import api from '../services/api';

const TareasPage = () => {
  const [tareas, setTareas] = useState([]);
  const [materias, setMaterias] = useState([]); // Para el select de materias
  
  // Estados para el formulario
  const [titulo, setTitulo] = useState('');
  const [descripcion, setDescripcion] = useState('');
  const [fechaEntrega, setFechaEntrega] = useState('');
  const [idMateria, setIdMateria] = useState('');
  
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchDatos();
  }, []);

  const fetchDatos = async () => {
    try {
      setLoading(true);
      // Traemos las tareas y las materias al mismo tiempo
      const [resTareas, resMaterias] = await Promise.all([
        api.get('/tareas'), // Ruta general de tareas
        api.get('/materias') // Para llenar el select
      ]);
      
      setTareas(resTareas.data);
      setMaterias(resMaterias.data);
    } catch (error) {
      console.error("Error al cargar datos:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const nuevaTarea = { 
        titulo, 
        descripcion, 
        fecha_entrega: fechaEntrega,
        id_materia: idMateria
      };
      
      await api.post('/tareas', nuevaTarea);
      
      // Limpiar formulario
      setTitulo('');
      setDescripcion('');
      setFechaEntrega('');
      setIdMateria('');
      
      fetchDatos(); // Recargar la tabla
    } catch (error) {
      console.error("Error al guardar tarea:", error.response?.data || error);
      alert('Error: ' + (error.response?.data?.error || 'No se pudo guardar la tarea'));
    }
  };

  const handleCompletar = async (id_tarea, yaEstaCompletada) => {
    // Si ya está completada, no hacemos nada (tu backend solo tiene ruta para marcar como TRUE)
    if (yaEstaCompletada) return; 

    try {
      // Usamos la ruta especial que tienes en el backend
      await api.patch(`/tareas/${id_tarea}/completar`); 
      fetchDatos(); // Recargamos para que se vea la palomita
    } catch (error) {
      console.error("Error al marcar como completada:", error);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('¿Seguro que deseas eliminar esta tarea?')) return;
    try {
      await api.delete(`/tareas/${id}`);
      fetchDatos();
    } catch (error) {
      console.error("Error al eliminar tarea:", error);
    }
  };

  const formatearFecha = (fecha) => {
    if (!fecha) return '-';
    return fecha.split('T')[0];
  };

  // Función para saber si una tarea está vencida (y ponerla roja)
  const estaVencida = (fecha, completada) => {
    if (completada) return false;
    const hoy = new Date().toISOString().split('T')[0];
    const fechaTarea = fecha.split('T')[0];
    return fechaTarea < hoy;
  };

  return (
    <div className="max-w-6xl mx-auto">
      <h1 className="text-3xl font-bold text-gray-800 mb-6">Mis Tareas</h1>

      {/* Formulario */}
      <div className="bg-white p-6 rounded-lg shadow-md mb-8">
        <h2 className="text-xl font-semibold mb-4">Agregar Nueva Tarea</h2>
        <form onSubmit={handleSubmit} className="flex flex-col md:flex-row gap-4 flex-wrap">
          
          <div className="flex-1 min-w-[200px]">
            <label className="block text-gray-700 font-medium mb-1">Materia</label>
            <select 
              value={idMateria}
              onChange={(e) => setIdMateria(e.target.value)}
              className="w-full border border-gray-300 rounded px-3 py-2 focus:outline-none focus:border-indigo-500"
              required
            >
              <option value="">Selecciona una materia...</option>
              {materias.map(m => (
                <option key={m.id_materia} value={m.id_materia}>
                  {m.nombre} ({m.periodo || 'Sin periodo'})
                </option>
              ))}
            </select>
          </div>

          <div className="flex-[2] min-w-[250px]">
            <label className="block text-gray-700 font-medium mb-1">Título de la tarea</label>
            <input 
              type="text" 
              value={titulo}
              onChange={(e) => setTitulo(e.target.value)}
              className="w-full border border-gray-300 rounded px-3 py-2 focus:outline-none focus:border-indigo-500"
              placeholder="Ej. Resumen Capítulo 1"
              required 
            />
          </div>

          <div className="flex-[2] min-w-[250px]">
            <label className="block text-gray-700 font-medium mb-1">Descripción (Opcional)</label>
            <input 
              type="text" 
              value={descripcion}
              onChange={(e) => setDescripcion(e.target.value)}
              className="w-full border border-gray-300 rounded px-3 py-2 focus:outline-none focus:border-indigo-500"
              placeholder="Ej. Leer páginas 10-25..."
            />
          </div>

          <div className="flex-1 min-w-[150px]">
            <label className="block text-gray-700 font-medium mb-1">Fecha de Entrega</label>
            <input 
              type="date" 
              value={fechaEntrega}
              onChange={(e) => setFechaEntrega(e.target.value)}
              className="w-full border border-gray-300 rounded px-3 py-2 focus:outline-none focus:border-indigo-500"
              required
            />
          </div>

          <div className="w-full flex justify-end mt-2">
            <button type="submit" className="bg-indigo-600 text-white px-8 py-2 rounded hover:bg-indigo-700">
              Guardar Tarea
            </button>
          </div>
        </form>
      </div>

      {/* Tabla de Tareas */}
      <div className="bg-white rounded-lg shadow-md overflow-hidden">
        <table className="min-w-full">
          <thead className="bg-indigo-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Estado</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Materia</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Tarea</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Fecha Límite</th>
              <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">Acciones</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {loading ? (
              <tr><td colSpan="5" className="px-6 py-4 text-center">Cargando datos...</td></tr>
            ) : tareas.length === 0 ? (
              <tr><td colSpan="5" className="px-6 py-4 text-center text-gray-500">No hay tareas pendientes. ¡Felicidades!</td></tr>
            ) : (
              tareas.map((t) => (
                <tr 
                  key={t.id_tarea} 
                  className={`hover:bg-gray-50 ${t.completada ? 'opacity-60 bg-gray-50' : ''} ${estaVencida(t.fecha_entrega, t.completada) ? 'bg-red-50' : ''}`}
                >
                  <td className="px-6 py-4">
                    <input 
                      type="checkbox" 
                      className="h-5 w-5 text-indigo-600 cursor-pointer"
                      checked={t.completada}
                      onChange={() => handleCompletar(t.id_tarea, t.completada)}
                      disabled={t.completada} // Si ya se completó, la bloqueamos
                    />
                  </td>
                  <td className="px-6 py-4 text-sm font-medium text-gray-900">{t.materia}</td>
                  <td className="px-6 py-4 text-sm text-gray-900">
                    <span className={t.completada ? 'line-through' : ''}>{t.titulo}</span>
                    {t.descripcion && <p className="text-xs text-gray-500 mt-1">{t.descripcion}</p>}
                  </td>
                  <td className="px-6 py-4 text-sm">
                    <span className={estaVencida(t.fecha_entrega, t.completada) ? 'text-red-600 font-bold' : 'text-gray-500'}>
                      {formatearFecha(t.fecha_entrega)}
                      {estaVencida(t.fecha_entrega, t.completada) && ' (Vencida)'}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right text-sm">
                    <button onClick={() => handleDelete(t.id_tarea)} className="text-red-600 hover:text-red-900">
                      Eliminar
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default TareasPage;