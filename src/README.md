# 🏨 Hotel Back-Office - Sistema de Gestión de Reservas

Sistema completo de back-office para gestión de reservas de salones de hotel, desarrollado con React y Supabase.

## 🌟 Características Principales

### ✅ Gestión Completa de Reservas
- **Calendario visual** con código de colores por estado
- **ABM completo** de reservas con validación de solapamientos
- **Estados de reserva**: Pendiente, Confirmado, Pagado, Cancelado
- **Soporte para reservas que cruzan medianoche**
- **Prevención automática de solapamientos** a nivel de base de datos

### 📊 Dashboard con KPIs
- Reservas del día
- Reservas de la semana
- Ingresos del mes
- Ocupación por salón

### 👥 Sistema de Usuarios y Roles
- **ADMIN**: Acceso completo al sistema
- **OPERADOR**: Acceso limitado (sin gestión de usuarios ni eliminación de salones)
- Autenticación segura con Supabase Auth
- Row-Level Security (RLS) implementado

### 🏢 Gestión de Recursos
- **Salones**: ABM completo con capacidad y precios
- **Clientes**: ABM completo con datos de contacto y empresa
- **Usuarios**: Creación y gestión de usuarios desde la app (solo ADMIN)

### 🎨 Interfaz Moderna
- Diseño responsive
- Código de colores intuitivo
- Búsqueda y filtros avanzados
- Formularios con validación
- Mensajes de éxito/error claros

## 🚀 Configuración Rápida

### 1. Pre-requisitos
- Cuenta de Supabase activa
- Proyecto de Supabase creado

### 2. Configurar Base de Datos
1. Abre el **SQL Editor** en tu Dashboard de Supabase
2. Ejecuta el script completo de `database-setup.sql`
3. Espera a que termine (creará tablas, constraints y policies)

### 3. Crear Usuario Administrador
1. Ve a **Authentication** > **Users**
2. Crea un usuario ADMIN:
   - Email: `admin@hotel.com`
   - Password: `Admin123!`
   - ✅ Auto Confirm User
3. Copia el User UID y ejecuta en SQL Editor:
```sql
INSERT INTO public.perfiles (user_id, nombre, rol) 
VALUES ('PEGA-UUID-AQUI', 'Administrador', 'ADMIN');
```

### 4. Iniciar Sesión
1. Email: `admin@hotel.com`
2. Password: `Admin123!`
3. ¡Listo! Ya puedes usar el sistema

### 5. Crear Usuarios Adicionales
Desde la aplicación (como ADMIN):
1. Ve a **Usuarios** → **Crear Usuario**
2. Completa el formulario
3. ¡El usuario se crea automáticamente!

📖 **Para instrucciones detalladas, ver `ADMIN-SETUP.md`**

## 📁 Estructura del Proyecto

```
/
├── App.tsx                    # Componente principal
├── database-setup.sql         # Script SQL completo
├── README.md                  # Este archivo
├── SETUP-INSTRUCTIONS.md      # Guía detallada de configuración
├── utils/
│   └── supabase/
│       └── client.ts         # Cliente + tipos TypeScript
└── components/
    ├── Login.tsx             # Autenticación
    ├── Layout.tsx            # Layout con navegación
    ├── Dashboard.tsx         # KPIs y estadísticas
    ├── CalendarView.tsx      # Vista de calendario
    ├── Reservas.tsx          # Lista de reservas
    ├── ReservaForm.tsx       # Formulario crear/editar
    ├── ReservaModal.tsx      # Modal de detalle
    ├── Salones.tsx           # Gestión de salones
    ├── Clientes.tsx          # Gestión de clientes
    └── Usuarios.tsx          # Gestión de usuarios
```

## 🎨 Código de Colores

| Estado | Color | Hex |
|--------|-------|-----|
| Pendiente | 🟡 Amarillo | `#F7C948` |
| Confirmado | 🔵 Azul | `#4C7AF2` |
| Pagado | 🟢 Verde | `#35B679` |
| Cancelado | ⚪ Gris | `#B0B7C3` |

## 🔐 Permisos por Rol

### ADMIN
- ✅ Ver, crear, editar y eliminar todo
- ✅ **Crear nuevos usuarios desde la app**
- ✅ Gestionar usuarios y roles
- ✅ Gestionar salones
- ✅ Acceso completo

### OPERADOR
- ✅ Ver todo
- ✅ Crear/editar reservas y clientes
- ✅ Cambiar estados de reservas
- ❌ No crear usuarios
- ❌ No gestionar usuarios
- ❌ No eliminar salones

## 🛡️ Seguridad

- **Row-Level Security (RLS)** habilitado en todas las tablas
- **Políticas de acceso** basadas en roles
- **Constraint de exclusión** para prevenir solapamientos
- **Autenticación segura** con Supabase Auth
- **Validaciones** a nivel de base de datos y frontend

## 📋 Esquema de Base de Datos

### Tablas Principales
- `salones` - Salones disponibles para reservar
- `clientes` - Información de clientes
- `reservas` - Reservas con validación de solapamiento
- `perfiles` - Perfiles de usuario con roles
- `pagos` - (Opcional) Registro de pagos

### Relaciones
```
reservas
  ├─ cliente → clientes
  ├─ salon → salones
  └─ creado_por → auth.users

perfiles
  └─ user_id → auth.users
```

## 🧪 Casos de Prueba

### 1. Validación de Solapamiento
Intenta crear dos reservas solapadas en el mismo salón:
- ✅ Debe mostrar error: "Ya existe una reserva en ese rango"

### 2. Reserva Cruzando Medianoche
Crea una reserva de 21:00 a 02:00 (día siguiente):
- ✅ Debe guardarse y mostrarse correctamente

### 3. Cambio de Estado
Cambia el estado: Pendiente → Confirmado → Pagado:
- ✅ Debe actualizar color en calendario

### 4. Permisos de OPERADOR
Como OPERADOR, intenta acceder a "Usuarios":
- ✅ No debe tener acceso

## 🔧 Tecnologías Utilizadas

- **Frontend**: React + TypeScript
- **Styling**: Tailwind CSS v4
- **Backend**: Supabase (PostgreSQL)
- **Auth**: Supabase Auth
- **RLS**: Row-Level Security
- **Iconos**: Lucide React

## 📝 Próximas Mejoras Sugeridas

1. **Reportes**: Exportar a PDF/Excel
2. **Notificaciones**: Emails automáticos
3. **Pagos**: Integración de pagos online
4. **Auditoría**: Log detallado de cambios
5. **Dashboard Avanzado**: Gráficos con Recharts
6. **Búsqueda Avanzada**: Filtros por fecha, monto, etc.
7. **Calendario Semanal/Diario**: Vistas adicionales
8. **Reservas Recurrentes**: Soporte para eventos repetitivos

## 🐛 Solución de Problemas

### "Usuario sin perfil asignado"
- **Causa**: Usuario en Auth sin registro en `perfiles`
- **Solución**: Ejecuta el INSERT en la tabla perfiles

### "Permission denied"
- **Causa**: RLS no configurado correctamente
- **Solución**: Re-ejecuta la sección de RLS del script SQL

### Calendario vacío
- **Causa**: Reservas fuera del mes visible
- **Solución**: Navega al mes correcto o crea reservas nuevas

## 📚 Documentación Adicional

- [Supabase Documentation](https://supabase.com/docs)
- [React Documentation](https://react.dev)
- [Tailwind CSS Documentation](https://tailwindcss.com)
- Ver `SETUP-INSTRUCTIONS.md` para guía completa

## ⚠️ Notas Importantes

- Este sistema está diseñado para **prototipos y herramientas internas**
- Para uso en producción con datos reales, implementar medidas de seguridad adicionales
- Las credenciales `anon key` son públicas por diseño (normal para apps frontend)
- Nunca exponer el `service_role_key` en el frontend
- Supabase maneja automáticamente zonas horarias (UTC + conversión local)

## 💡 Extensibilidad

El código está estructurado para facilitar extensiones:

- **Nuevas tablas**: Agregar a `database-setup.sql` y `client.ts`
- **Nuevos roles**: Modificar constraint y policies de `perfiles`
- **Nuevos estados**: Actualizar constraint de `reservas` y `ESTADO_COLORS`
- **Nuevas páginas**: Agregar componente y caso en `App.tsx`

## 🤝 Contribuciones

Este proyecto fue generado con **Figma Make** como sistema completo y funcional.

Para mejoras o reportes de bugs, documenta:
1. Descripción del problema
2. Pasos para reproducir
3. Comportamiento esperado vs actual
4. Screenshots si aplica

---

## 📞 Contacto y Soporte

Para soporte adicional:
- Documentación de Supabase: https://supabase.com/docs
- Supabase Discord: https://discord.supabase.com

---

**Desarrollado con ❤️ usando Figma Make + Supabase**
