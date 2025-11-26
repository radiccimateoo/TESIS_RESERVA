import { useState, useEffect } from 'react';
import { supabase, Reserva, Salon, Cliente } from '../utils/supabase/client';
import { X, AlertCircle, CheckCircle } from 'lucide-react';

type ReservaFormProps = {
  reserva?: Reserva | null;
  onClose: () => void;
};

export function ReservaForm({ reserva, onClose }: ReservaFormProps) {
  const [salones, setSalones] = useState<Salon[]>([]);
  const [clientes, setClientes] = useState<Cliente[]>([]);
  const [loading, setLoading] = useState(false);
  const [loadingData, setLoadingData] = useState(true);
  const [message, setMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null);

  // Form fields
  const [idCliente, setIdCliente] = useState(reserva?.id_cliente || 0);
  const [idSalon, setIdSalon] = useState(reserva?.id_salon || 0);
  const [fechaInicio, setFechaInicio] = useState(
    reserva ? new Date(reserva.fecha_inicio).toISOString().slice(0, 16) : ''
  );
  const [fechaFin, setFechaFin] = useState(
    reserva ? new Date(reserva.fecha_fin).toISOString().slice(0, 16) : ''
  );
  const [estado, setEstado] = useState<Reserva['estado']>(reserva?.estado || 'Pendiente');
  const [monto, setMonto] = useState(reserva?.monto.toString() || '0');
  const [observaciones, setObservaciones] = useState(reserva?.observaciones || '');
  const [clienteSearch, setClienteSearch] = useState(reserva?.cliente?.nombre || '');
  const [showClienteDropdown, setShowClienteDropdown] = useState(false);

  useEffect(() => {
    loadInitialData();
  }, []);

  const loadInitialData = async () => {
    try {
      setLoadingData(true);

      const [salonesRes, clientesRes] = await Promise.all([
        supabase.from('salones').select('*').order('nombre'),
        supabase.from('clientes').select('*').order('nombre'),
      ]);

      if (salonesRes.error) throw salonesRes.error;
      if (clientesRes.error) throw clientesRes.error;

      setSalones(salonesRes.data || []);
      setClientes(clientesRes.data || []);
    } catch (err: any) {
      console.error('Error loading data:', err);
      setMessage({ type: 'error', text: err.message });
    } finally {
      setLoadingData(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage(null);

    // Validations
    if (!idCliente || !idSalon || !fechaInicio || !fechaFin) {
      setMessage({ type: 'error', text: 'Por favor complete todos los campos requeridos' });
      return;
    }

    if (new Date(fechaFin) <= new Date(fechaInicio)) {
      setMessage({ type: 'error', text: 'La fecha de fin debe ser posterior a la fecha de inicio' });
      return;
    }

    try {
      setLoading(true);

      const { data: userData } = await supabase.auth.getUser();

      const reservaData = {
        id_cliente: idCliente,
        id_salon: idSalon,
        fecha_inicio: new Date(fechaInicio).toISOString(),
        fecha_fin: new Date(fechaFin).toISOString(),
        estado,
        monto: parseFloat(monto),
        observaciones: observaciones || null,
        creado_por: userData.user?.id,
      };

      let error;

      if (reserva) {
        // Update existing
        const { error: updateError } = await supabase
          .from('reservas')
          .update(reservaData)
          .eq('id', reserva.id);
        error = updateError;
      } else {
        // Create new
        const { error: insertError } = await supabase
          .from('reservas')
          .insert([reservaData]);
        error = insertError;
      }

      if (error) {
        // Check for overlap constraint violation
        if (error.code === '23P01' || error.message.includes('reservas_no_solape_excl')) {
          throw new Error('Ya existe una reserva en ese rango de fechas para el salón seleccionado. Por favor elija otro horario.');
        }
        throw error;
      }

      setMessage({
        type: 'success',
        text: reserva ? 'Reserva actualizada correctamente' : 'Reserva creada correctamente',
      });

      setTimeout(() => {
        onClose();
      }, 1500);
    } catch (err: any) {
      console.error('Error saving reserva:', err);
      setMessage({ type: 'error', text: err.message });
    } finally {
      setLoading(false);
    }
  };

  const filteredClientes = clientes.filter(c =>
    c.nombre.toLowerCase().includes(clienteSearch.toLowerCase())
  );

  const handleClienteSelect = (cliente: Cliente) => {
    setIdCliente(cliente.id);
    setClienteSearch(cliente.nombre);
    setShowClienteDropdown(false);
  };

  if (loadingData) {
    return (
      <div className="p-8">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-gray-200 rounded w-1/4"></div>
          <div className="h-64 bg-gray-200 rounded"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-8">
      <div className="max-w-4xl mx-auto">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-gray-900">{reserva ? 'Editar Reserva' : 'Nueva Reserva'}</h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <X className="w-5 h-5 text-gray-500" />
          </button>
        </div>

        {message && (
          <div
            className={`flex items-start gap-2 p-3 rounded-lg mb-6 ${
              message.type === 'success'
                ? 'bg-green-50 border border-green-200'
                : 'bg-red-50 border border-red-200'
            }`}
          >
            {message.type === 'success' ? (
              <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0" />
            ) : (
              <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0" />
            )}
            <p className={`text-sm ${message.type === 'success' ? 'text-green-800' : 'text-red-800'}`}>
              {message.text}
            </p>
          </div>
        )}

        <form onSubmit={handleSubmit} className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 space-y-6">
          {/* Cliente - Autocomplete */}
          <div>
            <label className="block text-sm text-gray-700 mb-2">
              Cliente <span className="text-red-500">*</span>
            </label>
            <div className="relative">
              <input
                type="text"
                value={clienteSearch}
                onChange={(e) => {
                  setClienteSearch(e.target.value);
                  setShowClienteDropdown(true);
                  setIdCliente(0);
                }}
                onFocus={() => setShowClienteDropdown(true)}
                placeholder="Buscar cliente..."
                required
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
              {showClienteDropdown && filteredClientes.length > 0 && (
                <div className="absolute z-10 w-full mt-1 bg-white border border-gray-300 rounded-lg shadow-lg max-h-48 overflow-y-auto">
                  {filteredClientes.map(cliente => (
                    <button
                      key={cliente.id}
                      type="button"
                      onClick={() => handleClienteSelect(cliente)}
                      className="w-full text-left px-4 py-2 hover:bg-gray-50 transition-colors"
                    >
                      <div className="text-sm text-gray-900">{cliente.nombre}</div>
                      {cliente.empresa && (
                        <div className="text-xs text-gray-500">{cliente.empresa}</div>
                      )}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Salón */}
          <div>
            <label className="block text-sm text-gray-700 mb-2">
              Salón <span className="text-red-500">*</span>
            </label>
            <select
              value={idSalon}
              onChange={(e) => setIdSalon(Number(e.target.value))}
              required
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value={0}>Seleccione un salón</option>
              {salones.map(salon => (
                <option key={salon.id} value={salon.id}>
                  {salon.nombre} - Capacidad: {salon.capacidad} personas - ${salon.precio_base}
                </option>
              ))}
            </select>
          </div>

          {/* Fecha y Hora */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm text-gray-700 mb-2">
                Fecha y Hora de Inicio <span className="text-red-500">*</span>
              </label>
              <input
                type="datetime-local"
                value={fechaInicio}
                onChange={(e) => setFechaInicio(e.target.value)}
                required
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>

            <div>
              <label className="block text-sm text-gray-700 mb-2">
                Fecha y Hora de Fin <span className="text-red-500">*</span>
              </label>
              <input
                type="datetime-local"
                value={fechaFin}
                onChange={(e) => setFechaFin(e.target.value)}
                required
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
          </div>

          {/* Estado y Monto */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm text-gray-700 mb-2">
                Estado <span className="text-red-500">*</span>
              </label>
              <select
                value={estado}
                onChange={(e) => setEstado(e.target.value as Reserva['estado'])}
                required
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="Pendiente">Pendiente</option>
                <option value="Confirmado">Confirmado</option>
                <option value="Pagado">Pagado</option>
                <option value="Cancelado">Cancelado</option>
              </select>
            </div>

            <div>
              <label className="block text-sm text-gray-700 mb-2">
                Monto <span className="text-red-500">*</span>
              </label>
              <input
                type="number"
                step="0.01"
                min="0"
                value={monto}
                onChange={(e) => setMonto(e.target.value)}
                required
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
          </div>

          {/* Observaciones */}
          <div>
            <label className="block text-sm text-gray-700 mb-2">
              Observaciones
            </label>
            <textarea
              value={observaciones}
              onChange={(e) => setObservaciones(e.target.value)}
              rows={3}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
              placeholder="Detalles adicionales de la reserva..."
            ></textarea>
          </div>

          {/* Actions */}
          <div className="flex justify-end gap-3 pt-4 border-t border-gray-200">
            <button
              type="button"
              onClick={onClose}
              className="px-6 py-2 bg-gray-200 text-gray-800 rounded-lg hover:bg-gray-300 transition-colors"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              {loading ? 'Guardando...' : reserva ? 'Actualizar' : 'Crear Reserva'}
            </button>
          </div>
        </form>

        <div className="mt-4 p-4 bg-blue-50 border border-blue-200 rounded-lg">
          <p className="text-sm text-blue-800">
            <strong>Nota:</strong> El sistema valida automáticamente que no haya solapamientos de reservas en el mismo salón. Si intenta crear una reserva que se solapa con otra existente (no cancelada), recibirá un error.
          </p>
        </div>
      </div>
    </div>
  );
}
