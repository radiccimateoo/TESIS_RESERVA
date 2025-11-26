# Hotel Back-Office - Instrucciones de Configuración

## 🚀 Configuración Inicial de Supabase

### 1. Ejecutar el Script de Base de Datos

1. Ve al **Supabase Dashboard** de tu proyecto
2. Navega a **SQL Editor**
3. Crea una nueva query
4. Copia y pega el contenido completo del archivo `database-setup.sql`
5. Ejecuta el script (puede tomar unos segundos)

El script creará:
- ✅ Tablas: `salones`, `clientes`, `perfiles`, `reservas`, `pagos`
- ✅ Constraint de exclusión para prevenir solapamientos
- ✅ Triggers para actualización de timestamps
- ✅ Row Level Security (RLS) policies
- ✅ Datos de ejemplo (salones y clientes)

### 2. Crear Usuarios

1. Ve a **Authentication** > **Users** en el Dashboard de Supabase
2. Haz clic en **Add user** > **Create new user**
3. Ingresa:
   - Email: `admin@hotel.com`
   - Password: (elige una contraseña segura)
   - ✅ Auto Confirm User: **activado**
4. Copia el **User UID** que aparece después de crear el usuario
5. Repite para crear un usuario operador con email `operador@hotel.com`

### 3. Asignar Perfiles a los Usuarios

1. Ve al **SQL Editor** nuevamente
2. Ejecuta los siguientes comandos (reemplaza los UUIDs con los de tus usuarios):

```sql
-- Crear perfil ADMIN
INSERT INTO public.perfiles (user_id, nombre, rol) 
VALUES ('AQUI-VA-EL-UUID-DEL-ADMIN', 'Administrador Hotel', 'ADMIN');

-- Crear perfil OPERADOR
INSERT INTO public.perfiles (user_id, nombre, rol) 
VALUES ('AQUI-VA-EL-UUID-DEL-OPERADOR', 'Operador Hotel', 'OPERADOR');
```

### 4. (Opcional) Agregar Reservas de Ejemplo

Una vez que tengas usuarios creados, puedes agregar reservas de ejemplo:

```sql
-- Reemplaza 'UUID-DEL-USUARIO' con el UUID de uno de tus usuarios
INSERT INTO public.reservas (id_cliente, id_salon, fecha_inicio, fecha_fin, estado, monto, observaciones, creado_por) VALUES
  (1, 1, '2025-10-20 18:00:00+00', '2025-10-20 23:00:00+00', 'Confirmado', 15000.00, 'Evento corporativo anual', 'UUID-DEL-USUARIO'),
  (2, 2, '2025-10-22 14:00:00+00', '2025-10-22 18:00:00+00', 'Pendiente', 8000.00, 'Reunión de directorio', 'UUID-DEL-USUARIO'),
  (3, 3, '2025-10-25 21:00:00+00', '2025-10-26 02:00:00+00', 'Pagado', 6000.00, 'Cena de gala - cruza medianoche', 'UUID-DEL-USUARIO');
```

---

## 🔐 Roles y Permisos

### ADMIN
- ✅ Ver, crear, editar y eliminar todo
- ✅ Gestionar usuarios y cambiar roles
- ✅ Gestionar salones
- ✅ Acceso completo a todas las funciones

### OPERADOR
- ✅ Ver todas las reservas, salones y clientes
- ✅ Crear y editar reservas y clientes
- ✅ Cambiar estados de reservas
- ❌ No puede eliminar salones
- ❌ No puede gestionar usuarios

---

## 📋 Características Implementadas

### ✅ Dashboard
- Reservas de hoy
- Reservas de la semana
- Ingresos del mes
- Ocupación por salón

### ✅ Calendario
- Vista mensual con todas las reservas
- Código de colores por estado
- Filtros por salón y estado
- Click para ver detalle

### ✅ Gestión de Reservas
- Lista completa con búsqueda y filtros
- Formulario de creación/edición
- Autocomplete de clientes
- Validación de fechas
- **Prevención automática de solapamientos**

### ✅ Gestión de Salones
- CRUD completo (solo ADMIN)
- Vista de tarjetas
- Información de capacidad y precios

### ✅ Gestión de Clientes
- CRUD completo
- Búsqueda avanzada
- Datos completos (empresa, teléfono, email, CUIT)

### ✅ Gestión de Usuarios
- Vista de todos los perfiles
- Cambio de roles (solo ADMIN)
- Información de creación

---

## 🎨 Código de Colores de Estados

- 🟡 **Pendiente**: `#F7C948` (amarillo)
- 🔵 **Confirmado**: `#4C7AF2` (azul)
- 🟢 **Pagado**: `#35B679` (verde)
- ⚪ **Cancelado**: `#B0B7C3` (gris)

---

## ⚠️ Validaciones Importantes

### Solapamiento de Reservas
El sistema previene automáticamente que se creen reservas solapadas en el mismo salón mediante una **constraint de exclusión** a nivel de base de datos.

Si intentas crear una reserva que se solapa con otra existente (no cancelada), verás el mensaje:
> "Ya existe una reserva en ese rango de fechas para el salón seleccionado. Por favor elija otro horario."

**Nota**: Las reservas canceladas no cuentan para la validación de solapamiento.

### Reservas que Cruzan Medianoche
El sistema maneja correctamente reservas que comienzan en un día y terminan al día siguiente (ej: 21:00 a 02:00).

---

## 🧪 Casos de Prueba

### 1. Test de Solapamiento
1. Crea una reserva para el Gran Salón: 20/10/2025 de 18:00 a 23:00
2. Intenta crear otra reserva para el mismo salón: 20/10/2025 de 20:00 a 22:00
3. **Resultado esperado**: Error indicando solapamiento

### 2. Test de Cruce de Medianoche
1. Crea una reserva: 25/10/2025 de 21:00 a 26/10/2025 02:00
2. Verifica que aparece correctamente en el calendario
3. **Resultado esperado**: Se muestra en el día 25 con horario completo

### 3. Test de Cambio de Estado
1. Crea una reserva en estado "Pendiente"
2. Cambia a "Confirmado"
3. Cambia a "Pagado"
4. **Resultado esperado**: El color y estado se actualizan correctamente

### 4. Test de Permisos de OPERADOR
1. Inicia sesión como OPERADOR
2. Intenta acceder a "Usuarios"
3. Intenta eliminar un salón
4. **Resultado esperado**: No puede ver Usuarios ni eliminar salones

---

## 🔧 Credenciales de Prueba

Después de completar la configuración:

**ADMIN:**
- Email: `admin@hotel.com`
- Password: (la que configuraste)

**OPERADOR:**
- Email: `operador@hotel.com`
- Password: (la que configuraste)

---

## 📚 Estructura del Proyecto

```
/
├── App.tsx                      # Componente principal con routing
├── database-setup.sql           # Script SQL completo
├── utils/
│   └── supabase/
│       ├── client.ts           # Cliente de Supabase + tipos
│       └── info.tsx            # Credenciales (generado por Make)
└── components/
    ├── Layout.tsx              # Layout con sidebar
    ├── Login.tsx               # Pantalla de login
    ├── Dashboard.tsx           # Dashboard con KPIs
    ├── CalendarView.tsx        # Vista de calendario
    ├── Reservas.tsx            # Lista de reservas
    ├── ReservaForm.tsx         # Formulario de reserva
    ├── ReservaModal.tsx        # Modal de detalle
    ├── Salones.tsx             # Gestión de salones
    ├── Clientes.tsx            # Gestión de clientes
    └── Usuarios.tsx            # Gestión de usuarios (ADMIN)
```

---

## 🚨 Solución de Problemas

### Error: "Usuario sin perfil asignado"
**Causa**: El usuario existe en Auth pero no tiene un registro en la tabla `perfiles`.
**Solución**: Ejecuta el INSERT correspondiente en el SQL Editor.

### Error: "permission denied"
**Causa**: Las políticas de RLS no están configuradas correctamente.
**Solución**: Re-ejecuta la sección de RLS del script `database-setup.sql`.

### Error al crear reserva sin mensaje específico
**Causa**: Puede ser un error de formato de fecha o falta de campos requeridos.
**Solución**: Verifica que todos los campos obligatorios estén completos y las fechas sean válidas.

### El calendario no muestra reservas
**Causa**: Las reservas pueden estar fuera del mes visible.
**Solución**: Navega al mes correcto o crea reservas con fechas actuales.

---

## 📝 Próximos Pasos Sugeridos

Una vez que el sistema básico funcione, puedes extender con:

1. **Reportes avanzados**: Exportar a PDF o Excel
2. **Notificaciones**: Enviar emails de confirmación
3. **Pagos**: Integración con sistema de pagos
4. **Auditoría**: Log de cambios detallado
5. **Dashboard avanzado**: Gráficos con Recharts
6. **Búsqueda avanzada**: Filtros por fecha, monto, etc.

---

## 💡 Notas Importantes

- Este sistema está diseñado para **prototipado e uso interno**
- Para producción con datos sensibles, implementar medidas de seguridad adicionales
- Las credenciales de Supabase son públicas en el código (anon key) - esto es normal para apps frontend
- El Service Role Key nunca debe exponerse en el frontend
- Supabase maneja automáticamente la zona horaria (UTC) - el navegador convierte a zona local

---

¿Necesitas ayuda? Consulta la documentación de Supabase: https://supabase.com/docs
