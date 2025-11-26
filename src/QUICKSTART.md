# 🚀 Quick Start Guide - Hotel Back-Office

## ⏱️ 5 Minutos para Comenzar

> **💡 Nota:** Si abres la aplicación y ves una pantalla de configuración, significa que la base de datos aún no está configurada. Sigue los pasos en pantalla o continúa con esta guía.

### Paso 1: Ejecutar SQL (2 min)
1. Abre **Supabase Dashboard** → **SQL Editor**
2. Pega el contenido de `database-setup.sql`
3. Click **Run** ✅

### Paso 2: Crear Usuario Admin (2 min)
1. Ve a **Authentication** → **Users**
2. Click **Add user** → **Create new user**
3. Email: `admin@hotel.com`
4. Password: *(tu contraseña)*
5. ✅ **Auto Confirm User** activado
6. **Copia el User UID**

### Paso 3: Asignar Perfil (1 min)
1. Vuelve al **SQL Editor**
2. Ejecuta (reemplaza el UUID):
```sql
INSERT INTO public.perfiles (user_id, nombre, rol) 
VALUES ('PEGA-AQUI-EL-UUID', 'Admin Hotel', 'ADMIN');
```

### Paso 4: Iniciar Sesión
1. Abre la aplicación
2. Email: `admin@hotel.com`
3. Password: *(la que configuraste)*
4. ¡Listo! 🎉

---

## 📱 Navegación Rápida

| Pantalla | Función |
|----------|---------|
| **Dashboard** | Ver KPIs y estadísticas |
| **Calendario** | Vista mensual de reservas |
| **Reservas** | Crear y gestionar reservas |
| **Salones** | Administrar salones |
| **Clientes** | Gestionar clientes |
| **Usuarios** | Cambiar roles (solo ADMIN) |

---

## 🎯 Tareas Comunes

### ✅ Crear una Reserva
1. **Reservas** → **Nueva Reserva**
2. Busca y selecciona cliente
3. Elige salón
4. Define fecha/hora inicio y fin
5. Establece estado y monto
6. **Crear Reserva**

### ✅ Agregar un Cliente
1. **Clientes** → **Nuevo Cliente**
2. Completa nombre (requerido)
3. Opcionalmente: empresa, teléfono, email, CUIT
4. **Crear**

### ✅ Crear un Salón (solo ADMIN)
1. **Salones** → **Nuevo Salón**
2. Nombre, capacidad, precio base
3. Opcionalmente: descripción
4. **Crear**

### ✅ Cambiar Estado de Reserva
**Opción 1 - Desde Calendario:**
1. Click en la reserva
2. Click en botón del nuevo estado

**Opción 2 - Desde Listado:**
1. **Reservas** → Click en ✏️ **Editar**
2. Cambiar campo Estado
3. **Actualizar**

---

## ⚠️ Validaciones Importantes

### 🚫 Solapamiento de Reservas
El sistema **previene automáticamente** que dos reservas se solapen en el mismo salón.

**Ejemplo de error:**
- Reserva existente: Salón A, 20/10 de 18:00 a 23:00
- Intentas crear: Salón A, 20/10 de 20:00 a 22:00
- ❌ Error: "Ya existe una reserva en ese rango..."

**Solución:** Elige otro horario o salón.

### ✅ Reservas que Cruzan Medianoche
El sistema soporta reservas que comienzan en un día y terminan al siguiente.

**Ejemplo válido:**
- Inicio: 25/10/2025 21:00
- Fin: 26/10/2025 02:00
- ✅ Se guarda correctamente

---

## 🎨 Estados y Colores

| Estado | Color | Cuándo Usar |
|--------|-------|-------------|
| 🟡 **Pendiente** | Amarillo | Reserva solicitada pero no confirmada |
| 🔵 **Confirmado** | Azul | Reserva confirmada, pendiente de pago |
| 🟢 **Pagado** | Verde | Reserva pagada completamente |
| ⚪ **Cancelado** | Gris | Reserva cancelada |

---

## 👥 Diferencias entre Roles

### 🔐 ADMIN (Administrador)
- ✅ Todo lo que puede OPERADOR
- ✅ Crear/editar/eliminar salones
- ✅ Gestionar usuarios y roles
- ✅ Acceso a pantalla "Usuarios"

### 👤 OPERADOR
- ✅ Ver dashboard y calendario
- ✅ Crear/editar reservas
- ✅ Crear/editar clientes
- ✅ Ver salones (solo lectura)
- ❌ No puede eliminar salones
- ❌ No puede gestionar usuarios

---

## 🐛 Problemas Comunes

### "Usuario sin perfil asignado"
**Solución:** Ejecuta el INSERT en la tabla `perfiles` con el UUID del usuario.

### No veo la opción "Usuarios"
**Causa:** Tu usuario es OPERADOR, no ADMIN.
**Solución:** Pide a un ADMIN que cambie tu rol.

### No puedo crear reserva - error de solapamiento
**Causa:** Ya existe una reserva en ese horario para ese salón.
**Solución:** Verifica en el calendario y elige otro horario.

### El calendario está vacío
**Causa:** No hay reservas en el mes visible.
**Solución:** Navega a otro mes o crea reservas nuevas.

---

## 📞 ¿Necesitas Ayuda?

1. Revisa `SETUP-INSTRUCTIONS.md` para guía detallada
2. Lee `README.md` para características completas
3. Consulta [Supabase Docs](https://supabase.com/docs)

---

## 🎓 Próximos Pasos

Después de la configuración inicial:

1. **Crea más usuarios** (ADMIN y OPERADOR)
2. **Agrega todos tus salones** reales
3. **Importa tus clientes** actuales
4. **Crea reservas de prueba** para familiarizarte
5. **Explora el calendario** y filtros
6. **Prueba cambiar estados** de reservas

---

**¡Listo para gestionar tus reservas! 🎉**
