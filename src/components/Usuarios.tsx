import { useState, useEffect } from 'react';
import { supabase, Perfil } from '../utils/supabase/client';
import { projectId, publicAnonKey } from '../utils/supabase/info';
import { AlertCircle, CheckCircle, Shield, User, Plus, X } from 'lucide-react';

export function Usuarios() {
  const [perfiles, setPerfiles] = useState<Perfil[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [message, setMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [creating, setCreating] = useState(false);
  
  // Form fields
  const [newEmail, setNewEmail] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [newNombre, setNewNombre] = useState('');
  const [newRol, setNewRol] = useState<'ADMIN' | 'OPERADOR'>('OPERADOR');

  useEffect(() => {
    loadPerfiles();
  }, []);

  const loadPerfiles = async () => {
    try {
      setLoading(true);
      setError('');

      const { data, error: queryError } = await supabase
        .from('perfiles')
        .select('*')
        .order('creado_en', { ascending: false });

      if (queryError) throw queryError;
      setPerfiles(data || []);
    } catch (err: any) {
      console.error('Error loading perfiles:', err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleChangeRol = async (userId: string, nuevoRol: 'ADMIN' | 'OPERADOR') => {
    if (!confirm(`¿Está seguro de cambiar el rol a ${nuevoRol}?`)) return;

    try {
      setMessage(null);

      const { error: updateError } = await supabase
        .from('perfiles')
        .update({ rol: nuevoRol })
        .eq('user_id', userId);

      if (updateError) throw updateError;

      setMessage({ type: 'success', text: `Rol actualizado a ${nuevoRol}` });
      loadPerfiles();
      setTimeout(() => setMessage(null), 3000);
    } catch (err: any) {
      console.error('Error updating rol:', err);
      setMessage({ type: 'error', text: err.message });
    }
  };

  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage(null);

    if (!newEmail || !newPassword || !newNombre || !newRol) {
      setMessage({ type: 'error', text: 'Todos los campos son requeridos' });
      return;
    }

    try {
      setCreating(true);

      // Get current user's access token
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) {
        throw new Error('No hay sesión activa');
      }

      // Call server endpoint to create user
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-484a241a/create-user`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${session.access_token}`,
          },
          body: JSON.stringify({
            email: newEmail,
            password: newPassword,
            nombre: newNombre,
            rol: newRol,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Error al crear usuario');
      }

      setMessage({ type: 'success', text: `Usuario ${newEmail} creado correctamente` });
      setShowCreateForm(false);
      setNewEmail('');
      setNewPassword('');
      setNewNombre('');
      setNewRol('OPERADOR');
      loadPerfiles();
      setTimeout(() => setMessage(null), 3000);
    } catch (err: any) {
      console.error('Error creating user:', err);
      setMessage({ type: 'error', text: err.message });
    } finally {
      setCreating(false);
    }
  };

  return (
    <div className="p-8">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-gray-900">Gestión de Usuarios</h2>
        {!showCreateForm && (
          <button
            onClick={() => setShowCreateForm(true)}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            <Plus className="w-5 h-5" />
            Crear Usuario
          </button>
        )}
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

      {error && (
        <div className="flex items-start gap-2 p-4 bg-red-50 border border-red-200 rounded-lg mb-6">
          <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0" />
          <p className="text-sm text-red-800">{error}</p>
        </div>
      )}

      {/* Create User Form */}
      {showCreateForm && (
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mb-6">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-gray-900">Crear Nuevo Usuario</h3>
            <button
              onClick={() => {
                setShowCreateForm(false);
                setNewEmail('');
                setNewPassword('');
                setNewNombre('');
                setNewRol('OPERADOR');
              }}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <X className="w-5 h-5 text-gray-500" />
            </button>
          </div>

          <form onSubmit={handleCreateUser} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm text-gray-700 mb-2">
                  Nombre Completo <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={newNombre}
                  onChange={(e) => setNewNombre(e.target.value)}
                  required
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Juan Pérez"
                />
              </div>

              <div>
                <label className="block text-sm text-gray-700 mb-2">
                  Email <span className="text-red-500">*</span>
                </label>
                <input
                  type="email"
                  value={newEmail}
                  onChange={(e) => setNewEmail(e.target.value)}
                  required
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="usuario@hotel.com"
                />
              </div>

              <div>
                <label className="block text-sm text-gray-700 mb-2">
                  Contraseña <span className="text-red-500">*</span>
                </label>
                <input
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  required
                  minLength={6}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="••••••••"
                />
                <p className="text-xs text-gray-500 mt-1">Mínimo 6 caracteres</p>
              </div>

              <div>
                <label className="block text-sm text-gray-700 mb-2">
                  Rol <span className="text-red-500">*</span>
                </label>
                <select
                  value={newRol}
                  onChange={(e) => setNewRol(e.target.value as 'ADMIN' | 'OPERADOR')}
                  required
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="OPERADOR">OPERADOR</option>
                  <option value="ADMIN">ADMIN</option>
                </select>
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => {
                  setShowCreateForm(false);
                  setNewEmail('');
                  setNewPassword('');
                  setNewNombre('');
                  setNewRol('OPERADOR');
                }}
                className="px-4 py-2 bg-gray-200 text-gray-800 rounded-lg hover:bg-gray-300 transition-colors"
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={creating}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                {creating ? 'Creando...' : 'Crear Usuario'}
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {loading ? (
          <div className="col-span-3 text-center py-8 text-gray-500">
            Cargando usuarios...
          </div>
        ) : perfiles.length === 0 ? (
          <div className="col-span-3 text-center py-8 text-gray-500">
            No hay usuarios registrados
          </div>
        ) : (
          perfiles.map(perfil => (
            <div key={perfil.user_id} className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
              <div className="flex items-start justify-between mb-4">
                <div className={`w-12 h-12 rounded-lg flex items-center justify-center ${
                  perfil.rol === 'ADMIN' ? 'bg-purple-100' : 'bg-blue-100'
                }`}>
                  {perfil.rol === 'ADMIN' ? (
                    <Shield className={`w-6 h-6 text-purple-600`} />
                  ) : (
                    <User className={`w-6 h-6 text-blue-600`} />
                  )}
                </div>
                <span className={`px-3 py-1 rounded-full text-xs ${
                  perfil.rol === 'ADMIN'
                    ? 'bg-purple-100 text-purple-800'
                    : 'bg-blue-100 text-blue-800'
                }`}>
                  {perfil.rol}
                </span>
              </div>

              <h3 className="text-gray-900 mb-2">{perfil.nombre}</h3>
              
              <p className="text-xs text-gray-500 mb-4 break-all">
                ID: {perfil.user_id}
              </p>

              <p className="text-sm text-gray-600 mb-4">
                Creado: {new Date(perfil.creado_en).toLocaleDateString('es-AR')}
              </p>

              <div className="pt-4 border-t border-gray-200">
                <p className="text-xs text-gray-600 mb-2">Cambiar rol a:</p>
                <div className="flex gap-2">
                  <button
                    onClick={() => handleChangeRol(perfil.user_id, 'ADMIN')}
                    disabled={perfil.rol === 'ADMIN'}
                    className="flex-1 px-3 py-2 text-xs bg-purple-600 text-white rounded-lg hover:bg-purple-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                  >
                    ADMIN
                  </button>
                  <button
                    onClick={() => handleChangeRol(perfil.user_id, 'OPERADOR')}
                    disabled={perfil.rol === 'OPERADOR'}
                    className="flex-1 px-3 py-2 text-xs bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                  >
                    OPERADOR
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
