import { useState, useEffect } from 'react';
import api from '../services/api';

const HorarioPage = () => {
  const [horarios, setHorarios] = useState([]);
  const [materias, setMaterias] = useState([]);
  const [loading, setLoading] = useState(false);

  // Estados del formulario (Iniciamos con 'LUN' en lugar de 'Lunes')
  const [idMateria, setIdMateria] = useState('');
 // 1. Cambiamos el estado inicial para que empiece con 'Lun' (y no 'LUN')
  const [diaSemana, setDiaSemana] = useState('Lun');
  const [horaInicio, setHoraInicio] = useState('');
  const [horaFin, setHoraFin] = useState('');

  // 2. Ajustamos los valores exactos que tu Base de Datos espera
  const diasSemana = [
    { valor: 'Lun', nombre: 'Lunes' },
    { valor: 'Mar', nombre: 'Martes' },
    { valor: 'Mie', nombre: 'Miércoles' },
    { valor: 'Jue', nombre: 'Jueves' },
    { valor: 'Vie', nombre: 'Viernes' }
    // ⚠️ Ojo: Quité el Sábado porque tu base de datos no lo acepta en su regla CHECK. 
    // Si algún día tienes clases en sábado, tendrías que modificar la base de datos primero.
  ];

  useEffect(() => {
    fetchDatos();
  }, []);

  const fetchDatos = async () => {
    try {
      setLoading(true);
      const [resHorarios, resMaterias] = await Promise.all([
        api.get('/horarios'), 
        api.get('/materias')
      ]);
      setHorarios(resHorarios.data);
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
      const nuevoHorario = {
        id_materia: idMateria,
        dia_semana: diaSemana, // <--- Aquí ya se enviará 'LUN', 'MAR', etc.
        hora_inicio: horaInicio,
        hora_fin: horaFin
      };

      await api.post('/horarios', nuevoHorario);

      setHoraInicio('');
      setHoraFin('');
      fetchDatos();
    } catch (error) {
      console.error("Error al guardar horario:", error);
      alert('Error: ' + (error.response?.data?.error || 'No se pudo guardar'));
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('¿Seguro que deseas quitar esta clase de tu horario?')) return;
    try {
      await api.delete(`/horarios/${id}`);
      fetchDatos();
    } catch (error) {
      console.error("Error al eliminar horario:", error);
    }
  };

  // Agrupamos usando el valor de 3 letras que viene de la BD
  const agruparPorDia = (valorDia) => {
    return horarios.filter(h => h.dia_semana === valorDia);
  };

  const formatearHora = (hora) => {
    if (!hora) return '';
    return hora.substring(0, 5); 
  };

  return (
    <div className="max-w-6xl mx-auto pb-10">
      <h1 className="text-3xl font-bold text-gray-800 mb-6">Mi Horario de Clases</h1>

      <div className="bg-white p-6 rounded-lg shadow-md mb-10">
        <h2 className="text-xl font-semibold mb-4 text-indigo-700">Agregar Clase al Horario</h2>
        <form onSubmit={handleSubmit} className="flex flex-col md:flex-row gap-4 items-end flex-wrap">
          
          <div className="flex-1 min-w-[200px]">
            <label className="block text-gray-700 font-medium mb-1">Materia</label>
            <select 
              value={idMateria} onChange={(e) => setIdMateria(e.target.value)} required
              className="w-full border border-gray-300 rounded px-3 py-2 focus:outline-none focus:border-indigo-500"
            >
              <option value="">Selecciona una materia...</option>
              {materias.map(m => (
                <option key={m.id_materia} value={m.id_materia}>{m.nombre}</option>
              ))}
            </select>
          </div>

          <div className="flex-1 min-w-[150px]">
            <label className="block text-gray-700 font-medium mb-1">Día</label>
            <select 
              value={diaSemana} onChange={(e) => setDiaSemana(e.target.value)} required
              className="w-full border border-gray-300 rounded px-3 py-2 focus:outline-none focus:border-indigo-500"
            >
              {/* Cambiamos para mostrar el nombre completo, pero guardar el valor de 3 letras */}
              {diasSemana.map(dia => (
                <option key={dia.valor} value={dia.valor}>{dia.nombre}</option>
              ))}
            </select>
          </div>

          <div className="flex-1 min-w-[120px]">
            <label className="block text-gray-700 font-medium mb-1">Inicia</label>
            <input 
              type="time" value={horaInicio} onChange={(e) => setHoraInicio(e.target.value)} required
              className="w-full border border-gray-300 rounded px-3 py-2 focus:outline-none focus:border-indigo-500"
            />
          </div>

          <div className="flex-1 min-w-[120px]">
            <label className="block text-gray-700 font-medium mb-1">Termina</label>
            <input 
              type="time" value={horaFin} onChange={(e) => setHoraFin(e.target.value)} required
              className="w-full border border-gray-300 rounded px-3 py-2 focus:outline-none focus:border-indigo-500"
            />
          </div>

          <button type="submit" className="bg-indigo-600 text-white px-6 py-2 rounded hover:bg-indigo-700 font-medium w-full md:w-auto">
            Añadir Clase
          </button>
        </form>
      </div>

      {loading ? (
        <div className="text-center text-gray-500 text-xl mt-10">Cargando horario...</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {diasSemana.map(dia => {
            const clasesDelDia = agruparPorDia(dia.valor); // <-- Filtramos con 'LUN', 'MAR', etc.
            
            if (clasesDelDia.length === 0) return null;

            return (
              <div key={dia.valor} className="bg-white rounded-lg shadow-md border-t-4 border-indigo-500 overflow-hidden">
                <div className="bg-indigo-50 py-3 px-4 border-b border-indigo-100">
                  <h3 className="text-lg font-bold text-indigo-900 text-center uppercase tracking-wide">{dia.nombre}</h3>
                </div>
                
                <ul className="divide-y divide-gray-100">
                  {clasesDelDia.map(clase => (
                    <li key={clase.id_horario} className="p-4 hover:bg-gray-50 transition-colors relative group">
                      <div className="flex justify-between items-start mb-1">
                        <span className="font-bold text-gray-800">{clase.materia}</span>
                        <button 
                          onClick={() => handleDelete(clase.id_horario)}
                          className="text-red-400 hover:text-red-600 opacity-0 group-hover:opacity-100 transition-opacity"
                          title="Quitar clase"
                        >
                          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path></svg>
                        </button>
                      </div>
                      <div className="flex items-center text-sm text-gray-600 mt-2 bg-gray-100 inline-block px-2 py-1 rounded">
                        <svg className="w-4 h-4 mr-1 inline" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
                        {formatearHora(clase.hora_inicio)} - {formatearHora(clase.hora_fin)}
                      </div>
                      <p className="text-xs text-gray-400 mt-2">Período: {clase.periodo}</p>
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </div>
      )}
      
      {!loading && horarios.length === 0 && (
        <div className="text-center bg-white p-10 rounded-lg shadow border border-dashed border-gray-300">
          <p className="text-gray-500 text-lg">Aún no tienes clases registradas en tu horario.</p>
          <p className="text-gray-400 text-sm mt-2">Usa el formulario de arriba para agregar tus primeras materias.</p>
        </div>
      )}
    </div>
  );
};

export default HorarioPage;