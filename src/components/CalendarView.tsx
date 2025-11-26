import { useState, useEffect } from 'react';
import { supabase, Reserva, Salon } from '../utils/supabase/client';
import { ChevronLeft, ChevronRight, Filter, X, AlertCircle } from 'lucide-react';
import { ReservaModal } from './ReservaModal';

const ESTADO_COLORS = {
  Pendiente: '#F7C948',
  Confirmado: '#4C7AF2',
  Pagado: '#35B679',
  Cancelado: '#B0B7C3',
};

export function CalendarView() {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [reservas, setReservas] = useState<Reserva[]>([]);
  const [salones, setSalones] = useState<Salon[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedReserva, setSelectedReserva] = useState<Reserva | null>(null);
  const [showModal, setShowModal] = useState(false);
  
  // Filters
  const [filterSalon, setFilterSalon] = useState<number | null>(null);
  const [filterEstado, setFilterEstado] = useState<string | null>(null);

  useEffect(() => {
    loadData();
  }, [currentDate, filterSalon, filterEstado]);

  const loadData = async () => {
    try {
      setLoading(true);
      setError('');

      // Load salones
      const { data: salonesData, error: salonesError } = await supabase
        .from('salones')
        .select('*')
        .order('nombre');

      if (salonesError) throw salonesError;
      setSalones(salonesData || []);

      // Load reservas for current month
      const startOfMonth = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1).toISOString();
      const endOfMonth = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0, 23, 59, 59).toISOString();

      let query = supabase
        .from('reservas')
        .select(`
          *,
          cliente:clientes(*),
          salon:salones(*)
        `)
        .gte('fecha_inicio', startOfMonth)
        .lte('fecha_inicio', endOfMonth)
        .order('fecha_inicio', { ascending: true });

      if (filterSalon) {
        query = query.eq('id_salon', filterSalon);
      }

      if (filterEstado) {
        query = query.eq('estado', filterEstado);
      }

      const { data: reservasData, error: reservasError } = await query;

      if (reservasError) throw reservasError;
      setReservas(reservasData || []);
    } catch (err: any) {
      console.error('Error loading calendar:', err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const getDaysInMonth = () => {
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const daysInMonth = lastDay.getDate();
    const startingDayOfWeek = firstDay.getDay();

    const days = [];
    for (let i = 0; i < startingDayOfWeek; i++) {
      days.push(null);
    }
    for (let i = 1; i <= daysInMonth; i++) {
      days.push(i);
    }
    return days;
  };

  const getReservasForDay = (day: number) => {
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();
    const dayStart = new Date(year, month, day, 0, 0, 0);
    const dayEnd = new Date(year, month, day, 23, 59, 59);

    return reservas.filter(r => {
      const inicio = new Date(r.fecha_inicio);
      return inicio >= dayStart && inicio <= dayEnd;
    });
  };

  const previousMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1));
  };

  const nextMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1));
  };

  const handleReservaClick = (reserva: Reserva) => {
    setSelectedReserva(reserva);
    setShowModal(true);
  };

  const handleModalClose = () => {
    setShowModal(false);
    setSelectedReserva(null);
    loadData();
  };

  const monthNames = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'];
  const dayNames = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];

  return (
    <div className="p-8">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-gray-900">Calendario de Reservas</h2>
        <div className="flex gap-2">
          <button onClick={previousMonth} className="p-2 hover:bg-gray-100 rounded-lg">
            <ChevronLeft className="w-5 h-5" />
          </button>
          <div className="px-4 py-2 bg-white border border-gray-200 rounded-lg">
            <span>{monthNames[currentDate.getMonth()]} {currentDate.getFullYear()}</span>
          </div>
          <button onClick={nextMonth} className="p-2 hover:bg-gray-100 rounded-lg">
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="flex gap-3 mb-6">
        <select
          value={filterSalon || ''}
          onChange={(e) => setFilterSalon(e.target.value ? Number(e.target.value) : null)}
          className="px-4 py-2 border border-gray-300 rounded-lg bg-white"
        >
          <option value="">Todos los salones</option>
          {salones.map(s => (
            <option key={s.id} value={s.id}>{s.nombre}</option>
          ))}
        </select>

        <select
          value={filterEstado || ''}
          onChange={(e) => setFilterEstado(e.target.value || null)}
          className="px-4 py-2 border border-gray-300 rounded-lg bg-white"
        >
          <option value="">Todos los estados</option>
          <option value="Pendiente">Pendiente</option>
          <option value="Confirmado">Confirmado</option>
          <option value="Pagado">Pagado</option>
          <option value="Cancelado">Cancelado</option>
        </select>

        {(filterSalon || filterEstado) && (
          <button
            onClick={() => {
              setFilterSalon(null);
              setFilterEstado(null);
            }}
            className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg flex items-center gap-2"
          >
            <X className="w-4 h-4" />
            Limpiar filtros
          </button>
        )}
      </div>

      {error && (
        <div className="flex items-start gap-2 p-4 bg-red-50 border border-red-200 rounded-lg mb-6">
          <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0" />
          <p className="text-sm text-red-800">{error}</p>
        </div>
      )}

      {/* Calendar Grid */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
        <div className="grid grid-cols-7 border-b border-gray-200">
          {dayNames.map(day => (
            <div key={day} className="p-3 text-center text-gray-700 bg-gray-50">
              {day}
            </div>
          ))}
        </div>

        <div className="grid grid-cols-7">
          {getDaysInMonth().map((day, idx) => {
            const dayReservas = day ? getReservasForDay(day) : [];
            return (
              <div
                key={idx}
                className={`min-h-[120px] p-2 border-b border-r border-gray-200 ${
                  !day ? 'bg-gray-50' : 'bg-white hover:bg-gray-50'
                }`}
              >
                {day && (
                  <>
                    <div className="text-sm text-gray-900 mb-2">{day}</div>
                    <div className="space-y-1">
                      {dayReservas.map(reserva => (
                        <button
                          key={reserva.id}
                          onClick={() => handleReservaClick(reserva)}
                          className="w-full text-left px-2 py-1 rounded text-xs text-white truncate"
                          style={{ backgroundColor: ESTADO_COLORS[reserva.estado] }}
                        >
                          {new Date(reserva.fecha_inicio).toLocaleTimeString('es-AR', { hour: '2-digit', minute: '2-digit' })}
                          {' - '}
                          {reserva.salon?.nombre}
                        </button>
                      ))}
                    </div>
                  </>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Legend */}
      <div className="mt-6 flex gap-4 flex-wrap">
        {Object.entries(ESTADO_COLORS).map(([estado, color]) => (
          <div key={estado} className="flex items-center gap-2">
            <div className="w-4 h-4 rounded" style={{ backgroundColor: color }}></div>
            <span className="text-sm text-gray-700">{estado}</span>
          </div>
        ))}
      </div>

      {showModal && selectedReserva && (
        <ReservaModal
          reserva={selectedReserva}
          onClose={handleModalClose}
        />
      )}
    </div>
  );
}
