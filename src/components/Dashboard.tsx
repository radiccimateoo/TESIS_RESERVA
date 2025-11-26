import { useState, useEffect } from 'react';
import { supabase, Reserva } from '../utils/supabase/client';
import { Calendar, DollarSign, TrendingUp, Building2, AlertCircle } from 'lucide-react';

export function Dashboard() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [reservasHoy, setReservasHoy] = useState(0);
  const [reservasSemana, setReservasSemana] = useState(0);
  const [ingresosMes, setIngresosMes] = useState(0);
  const [ocupacionSalones, setOcupacionSalones] = useState<any[]>([]);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      setLoading(true);
      const now = new Date();
      const startOfDay = new Date(now.setHours(0, 0, 0, 0)).toISOString();
      const endOfDay = new Date(now.setHours(23, 59, 59, 999)).toISOString();
      
      const startOfWeek = new Date(now);
      startOfWeek.setDate(now.getDate() - now.getDay());
      startOfWeek.setHours(0, 0, 0, 0);
      
      const endOfWeek = new Date(startOfWeek);
      endOfWeek.setDate(startOfWeek.getDate() + 6);
      endOfWeek.setHours(23, 59, 59, 999);

      const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1).toISOString();
      const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59).toISOString();

      // Reservas de hoy
      const { count: countHoy } = await supabase
        .from('reservas')
        .select('*', { count: 'exact', head: true })
        .gte('fecha_inicio', startOfDay)
        .lte('fecha_inicio', endOfDay)
        .neq('estado', 'Cancelado');

      setReservasHoy(countHoy || 0);

      // Reservas de la semana
      const { count: countSemana } = await supabase
        .from('reservas')
        .select('*', { count: 'exact', head: true })
        .gte('fecha_inicio', startOfWeek.toISOString())
        .lte('fecha_inicio', endOfWeek.toISOString())
        .neq('estado', 'Cancelado');

      setReservasSemana(countSemana || 0);

      // Ingresos del mes
      const { data: reservasMes } = await supabase
        .from('reservas')
        .select('monto')
        .gte('fecha_inicio', startOfMonth)
        .lte('fecha_inicio', endOfMonth)
        .in('estado', ['Confirmado', 'Pagado']);

      const totalIngresos = reservasMes?.reduce((sum, r) => sum + Number(r.monto), 0) || 0;
      setIngresosMes(totalIngresos);

      // Ocupación por salón
      const { data: salones } = await supabase.from('salones').select('*');
      const { data: reservasActivas } = await supabase
        .from('reservas')
        .select('id_salon')
        .gte('fecha_inicio', startOfMonth)
        .lte('fecha_inicio', endOfMonth)
        .neq('estado', 'Cancelado');

      const ocupacion = salones?.map(salon => ({
        nombre: salon.nombre,
        reservas: reservasActivas?.filter(r => r.id_salon === salon.id).length || 0,
      })) || [];

      setOcupacionSalones(ocupacion);
    } catch (err: any) {
      console.error('Error loading dashboard:', err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="p-8">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-gray-200 rounded w-1/4"></div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[1, 2, 3, 4].map(i => (
              <div key={i} className="h-32 bg-gray-200 rounded-lg"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-8">
        <div className="flex items-start gap-2 p-4 bg-red-50 border border-red-200 rounded-lg">
          <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0" />
          <div>
            <p className="text-red-800">Error al cargar el dashboard</p>
            <p className="text-sm text-red-600 mt-1">{error}</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-8">
      <h2 className="text-gray-900 mb-6">Dashboard</h2>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
              <Calendar className="w-6 h-6 text-blue-600" />
            </div>
          </div>
          <p className="text-gray-600 text-sm mb-1">Reservas Hoy</p>
          <p className="text-3xl text-gray-900">{reservasHoy}</p>
        </div>

        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
              <TrendingUp className="w-6 h-6 text-green-600" />
            </div>
          </div>
          <p className="text-gray-600 text-sm mb-1">Reservas Semana</p>
          <p className="text-3xl text-gray-900">{reservasSemana}</p>
        </div>

        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
              <DollarSign className="w-6 h-6 text-purple-600" />
            </div>
          </div>
          <p className="text-gray-600 text-sm mb-1">Ingresos del Mes</p>
          <p className="text-2xl text-gray-900">
            ${ingresosMes.toLocaleString('es-AR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </p>
        </div>

        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center">
              <Building2 className="w-6 h-6 text-orange-600" />
            </div>
          </div>
          <p className="text-gray-600 text-sm mb-1">Salones Activos</p>
          <p className="text-3xl text-gray-900">{ocupacionSalones.length}</p>
        </div>
      </div>

      {/* Ocupación por Salón */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <h3 className="text-gray-900 mb-4">Ocupación por Salón (Este Mes)</h3>
        <div className="space-y-4">
          {ocupacionSalones.map((salon, idx) => (
            <div key={idx}>
              <div className="flex justify-between items-center mb-2">
                <span className="text-sm text-gray-700">{salon.nombre}</span>
                <span className="text-sm text-gray-900">{salon.reservas} reservas</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div
                  className="bg-blue-600 h-2 rounded-full transition-all"
                  style={{ width: `${Math.min((salon.reservas / 10) * 100, 100)}%` }}
                ></div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
