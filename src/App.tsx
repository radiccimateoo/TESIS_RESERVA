import { useState, useEffect } from 'react';
import { supabase, Perfil } from './utils/supabase/client';
import { Login } from './components/Login';
import { Layout } from './components/Layout';
import { Dashboard } from './components/Dashboard';
import { CalendarView } from './components/CalendarView';
import { Reservas } from './components/Reservas';
import { Salones } from './components/Salones';
import { Clientes } from './components/Clientes';
import { Usuarios } from './components/Usuarios';

export default function App() {
  const [session, setSession] = useState<any>(null);
  const [perfil, setPerfil] = useState<Perfil | null>(null);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState('dashboard');

  useEffect(() => {
    checkSession();

    const { data: authListener } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
      if (session) {
        loadPerfil(session.user.id);
      } else {
        setPerfil(null);
      }
    });

    return () => {
      authListener.subscription.unsubscribe();
    };
  }, []);

  const checkSession = async () => {
    try {
      const { data: { session: currentSession } } = await supabase.auth.getSession();
      setSession(currentSession);

      if (currentSession) {
        await loadPerfil(currentSession.user.id);
      }
    } catch (err) {
      console.error('Error checking session:', err);
    } finally {
      setLoading(false);
    }
  };

  const loadPerfil = async (userId: string) => {
    try {
      const { data, error } = await supabase
        .from('perfiles')
        .select('*')
        .eq('user_id', userId)
        .single();

      if (error) {
        console.error('Error loading perfil:', error);
        throw error;
      }
      setPerfil(data);
    } catch (err: any) {
      console.error('Error loading perfil:', err);
      setPerfil(null);
    }
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    setSession(null);
    setPerfil(null);
    setCurrentPage('dashboard');
  };

  const handleNavigate = (page: string) => {
    setCurrentPage(page);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">Cargando...</p>
        </div>
      </div>
    );
  }

  if (!session || !perfil) {
    return <Login onLoginSuccess={checkSession} />;
  }

  const renderPage = () => {
    switch (currentPage) {
      case 'dashboard':
        return <Dashboard />;
      case 'calendar':
        return <CalendarView />;
      case 'reservas':
        return <Reservas />;
      case 'salones':
        return <Salones perfil={perfil} />;
      case 'clientes':
        return <Clientes />;
      case 'usuarios':
        return perfil.rol === 'ADMIN' ? <Usuarios /> : <Dashboard />;
      default:
        return <Dashboard />;
    }
  };

  return (
    <Layout
      currentPage={currentPage}
      onNavigate={handleNavigate}
      perfil={perfil}
      onLogout={handleLogout}
    >
      {renderPage()}
    </Layout>
  );
}
