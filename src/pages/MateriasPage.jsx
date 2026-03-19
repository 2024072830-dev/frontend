import { useState, useEffect } from 'react';
import api from '../services/api';

const MateriasPage = () => {
  const [materias, setMaterias] = useState([]);
  const [periodos, setPeriodos] = useState([]); // Para guardar la lista de periodos
  
  // Datos del formulario
  const [nombre, setNombre] = useState('');
  const [profesor, setProfesor] = useState('');
  const [idPeriodo, setIdPeriodo] = useState(''); 
  
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchDatos();
  }, []);

  const fetchDatos = async () => {
    try {
      setLoading(true);
      // Traemos las materias y los periodos al mismo tiempo
      const [resMaterias, resPeriodos] = await Promise.all([
        api.get('/materias'),
        api.get('/periodos') // Asumiendo que esta es tu ruta para periodos
      ]);
      
      setMaterias(resMaterias.data);
      setPeriodos(resPeriodos.data);
    } catch (error) {
      console.error("Error al cargar datos:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      // Armamos el paquete exactamente como tu backend lo pide
      const nuevaMateria = { 
        nombre: nombre, 
        profesor: profesor,
        id_periodo: idPeriodo
      };
      
      await api.post('/materias', nuevaMateria); 
      
      // Limpiamos y recargamos
      setNombre('');
      setProfesor('');
      setIdPeriodo('');
      fetchDatos(); 
      
    } catch (error) {
      console.error("Error al guardar materia:", error.response?.data || error);
      alert('Error: ' + (error.response?.data?.error || 'No se pudo guardar'));
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('¿Seguro que deseas eliminar esta materia?')) return;
    try {
      // Tu backend pide el id_materia en la URL
      await api.delete(`/materias/${id}`);
      fetchDatos();
    } catch (error) {
      console.error("Error al eliminar materia:", error);
    }
  };

  return (
    <div className="max-w-4xl mx-auto">
      <h1 className="text-3xl font-bold text-gray-800 mb-6">Mis Materias</h1>

      {/* Formulario */}
      <div className="bg-white p-6 rounded-lg shadow-md mb-8">
        <form onSubmit={handleSubmit} className="flex flex-col md:flex-row gap-4 items-end">
          
          <div className="flex-1">
            <label className="block text-gray-700 font-medium mb-1">Periodo Escolar</label>
            <select 
              value={idPeriodo}
              onChange={(e) => setIdPeriodo(e.target.value)}
              className="w-full border border-gray-300 rounded px-3 py-2 focus:outline-none focus:border-indigo-500"
              required
            >
              <option value="">Selecciona un periodo...</option>
              {periodos.map(p => (
                <option key={p.id_periodo} value={p.id_periodo}>{p.nombre}</option>
              ))}
            </select>
          </div>

          <div className="flex-1">
            <label className="block text-gray-700 font-medium mb-1">Materia</label>
            <input 
              type="text" 
              value={nombre}
              onChange={(e) => setNombre(e.target.value)}
              className="w-full border border-gray-300 rounded px-3 py-2 focus:outline-none focus:border-indigo-500"
              placeholder="Ej. Matemáticas"
              required 
            />
          </div>

          <div className="flex-1">
            <label className="block text-gray-700 font-medium mb-1">Profesor (Opcional)</label>
            <input 
              type="text" 
              value={profesor}
              onChange={(e) => setProfesor(e.target.value)}
              className="w-full border border-gray-300 rounded px-3 py-2 focus:outline-none focus:border-indigo-500"
              placeholder="Ej. Esdras"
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
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Materia</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Profesor</th>
              <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">Acciones</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {loading ? (
              <tr><td colSpan="4" className="px-6 py-4 text-center">Cargando datos...</td></tr>
            ) : materias.length === 0 ? (
              <tr><td colSpan="4" className="px-6 py-4 text-center text-gray-500">No hay materias registradas.</td></tr>
            ) : (
              materias.map((mat) => (
                <tr key={mat.id_materia} className="hover:bg-gray-50">
                  <td className="px-6 py-4 text-sm text-gray-500">{mat.periodo}</td>
                  <td className="px-6 py-4 text-sm font-medium text-gray-900">{mat.nombre}</td>
                  <td className="px-6 py-4 text-sm text-gray-500">{mat.profesor || '-'}</td>
                  <td className="px-6 py-4 text-right text-sm">
                    <button onClick={() => handleDelete(mat.id_materia)} className="text-red-600 hover:text-red-900">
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

export default MateriasPage;