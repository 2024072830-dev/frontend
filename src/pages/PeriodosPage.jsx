import { useState, useEffect } from 'react';
import api from '../services/api';

const PeriodosPage = () => {
  const [periodos, setPeriodos] = useState([]);
  
  // Estados para el formulario
  const [nombre, setNombre] = useState('');
  const [fechaInicio, setFechaInicio] = useState('');
  const [fechaFin, setFechaFin] = useState('');
  const [loading, setLoading] = useState(false);

  // Cargar periodos al montar el componente
  useEffect(() => {
    fetchPeriodos();
  }, []);

  const fetchPeriodos = async () => {
    try {
      setLoading(true);
      const response = await api.get('/periodos');
      setPeriodos(response.data);
    } catch (error) {
      console.error("Error al cargar periodos:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      // Ajusta los nombres de estas variables si tu backend las pide diferente
      const nuevoPeriodo = { 
        nombre, 
        fecha_inicio: fechaInicio, 
        fecha_fin: fechaFin 
      };
      
      await api.post('/periodos', nuevoPeriodo);
      
      // Limpiar formulario
      setNombre('');
      setFechaInicio('');
      setFechaFin('');
      
      // Recargar la tabla
      fetchPeriodos();
      
    } catch (error) {
      console.error("Error al guardar periodo:", error.response?.data || error);
      alert('Error al guardar: ' + (error.response?.data?.error || 'Verifica los datos'));
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('¿Seguro que deseas eliminar este periodo? Todas las materias asociadas podrían eliminarse también.')) return;
    
    try {
      await api.delete(`/periodos/${id}`);
      fetchPeriodos();
    } catch (error) {
      console.error("Error al eliminar periodo:", error);
      alert('No se pudo eliminar. Revisa que no tenga materias asignadas.');
    }
  };

  // Función para formatear las fechas visualmente en la tabla
  const formatearFecha = (fecha) => {
    if (!fecha) return '-';
    // Cortamos la fecha si viene como ISO (ej: 2026-08-15T00:00:00.000Z)
    return fecha.split('T')[0]; 
  };

  return (
    <div className="max-w-5xl mx-auto">
      <h1 className="text-3xl font-bold text-gray-800 mb-6">Mis Periodos Escolares</h1>

      {/* Formulario */}
      <div className="bg-white p-6 rounded-lg shadow-md mb-8">
        <h2 className="text-xl font-semibold mb-4">Agregar Nuevo Periodo</h2>
        <form onSubmit={handleSubmit} className="flex flex-col md:flex-row gap-4 items-end">
          
          <div className="flex-[2]">
            <label className="block text-gray-700 font-medium mb-1">Nombre del Periodo</label>
            <input 
              type="text" 
              value={nombre}
              onChange={(e) => setNombre(e.target.value)}
              className="w-full border border-gray-300 rounded px-3 py-2 focus:outline-none focus:border-indigo-500"
              placeholder="Ej. Semestre Ene-Jun 2026"
              required 
            />
          </div>

          <div className="flex-1">
            <label className="block text-gray-700 font-medium mb-1">Fecha de Inicio</label>
            <input 
              type="date" 
              value={fechaInicio}
              onChange={(e) => setFechaInicio(e.target.value)}
              className="w-full border border-gray-300 rounded px-3 py-2 focus:outline-none focus:border-indigo-500"
              required
            />
          </div>

          <div className="flex-1">
            <label className="block text-gray-700 font-medium mb-1">Fecha de Fin</label>
            <input 
              type="date" 
              value={fechaFin}
              onChange={(e) => setFechaFin(e.target.value)}
              className="w-full border border-gray-300 rounded px-3 py-2 focus:outline-none focus:border-indigo-500"
              required
            />
          </div>

          <button type="submit" className="bg-indigo-600 text-white px-6 py-2 rounded hover:bg-indigo-700">
            Guardar
          </button>
        </form>
      </div>

      {/* Tabla */}
      <div className="bg-white rounded-lg shadow-md overflow-hidden">
        <table className="min-w-full">
          <thead className="bg-indigo-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Periodo</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Inicio</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Fin</th>
              <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">Acciones</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {loading ? (
              <tr><td colSpan="4" className="px-6 py-4 text-center">Cargando datos...</td></tr>
            ) : periodos.length === 0 ? (
              <tr><td colSpan="4" className="px-6 py-4 text-center text-gray-500">No hay periodos registrados.</td></tr>
            ) : (
              periodos.map((p) => (
                <tr key={p.id_periodo} className="hover:bg-gray-50">
                  <td className="px-6 py-4 text-sm font-medium text-gray-900">{p.nombre}</td>
                  <td className="px-6 py-4 text-sm text-gray-500">{formatearFecha(p.fecha_inicio)}</td>
                  <td className="px-6 py-4 text-sm text-gray-500">{formatearFecha(p.fecha_fin)}</td>
                  <td className="px-6 py-4 text-right text-sm">
                    <button onClick={() => handleDelete(p.id_periodo)} className="text-red-600 hover:text-red-900">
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

export default PeriodosPage;