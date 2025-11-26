import { createClient } from '@supabase/supabase-js';
import { projectId, publicAnonKey } from './info';

const supabaseUrl = `https://${projectId}.supabase.co`;

export const supabase = createClient(supabaseUrl, publicAnonKey);

export type Perfil = {
  user_id: string;
  nombre: string;
  rol: 'ADMIN' | 'OPERADOR';
  creado_en: string;
};

export type Salon = {
  id: number;
  nombre: string;
  capacidad: number;
  precio_base: number;
  descripcion?: string;
};

export type Cliente = {
  id: number;
  nombre: string;
  empresa?: string;
  telefono?: string;
  email?: string;
  cuit?: string;
};

export type Reserva = {
  id: number;
  id_cliente: number;
  id_salon: number;
  fecha_inicio: string;
  fecha_fin: string;
  estado: 'Pendiente' | 'Confirmado' | 'Pagado' | 'Cancelado';
  monto: number;
  observaciones?: string;
  creado_por?: string;
  creado_en: string;
  actualizado_en?: string;
  cliente?: Cliente;
  salon?: Salon;
};

// Exponer supabase en consola para debug
// (sí, con punto y coma al inicio por si hay minificación)
;(window as any).supabase = supabase;
