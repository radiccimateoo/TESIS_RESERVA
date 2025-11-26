# 🔐 Configuración del Usuario Administrador

## Opción Recomendada: Crear via Dashboard de Supabase

### Paso 1: Ejecutar el Script SQL Principal
1. Abre **Supabase Dashboard** → **SQL Editor**
2. Copia y pega todo el contenido de `database-setup.sql`
3. Click **Run**
4. Espera a que termine (verás "Success" cuando complete)

### Paso 2: Crear el Usuario Admin
1. Ve a **Authentication** → **Users** en el Dashboard
2. Click **Add user** → **Create new user**
3. Completa los datos:
   - **Email**: `admin@hotel.com`
   - **Password**: `Admin123!` (o la que prefieras)
   - ✅ Marca **Auto Confirm User**
4. Click **Create user**
5. **IMPORTANTE**: Copia el **User UID** que aparece (lo necesitarás en el siguiente paso)

### Paso 3: Asignar Perfil de Admin
1. Vuelve al **SQL Editor**
2. Ejecuta este comando (reemplaza el UUID con el que copiaste):

```sql
INSERT INTO public.perfiles (user_id, nombre, rol) 
VALUES ('PEGA-AQUI-EL-UUID-COPIADO', 'Administrador', 'ADMIN');
```

### Paso 4: Iniciar Sesión
1. Abre la aplicación
2. Inicia sesión con:
   - **Email**: `admin@hotel.com`
   - **Password**: `Admin123!` (o la que configuraste)
3. ¡Listo! Ya tienes acceso completo como administrador

---

## 🎯 Crear Usuarios Adicionales (desde la App)

Una vez que tengas acceso como ADMIN, puedes crear usuarios directamente desde la aplicación:

### Desde el Panel de Usuarios
1. Inicia sesión como ADMIN
2. Ve a **Usuarios** en el menú lateral
3. Click en **Crear Usuario**
4. Completa el formulario:
   - Nombre completo
   - Email
   - Contraseña (mínimo 6 caracteres)
   - Rol (ADMIN u OPERADOR)
5. Click **Crear Usuario**

¡El usuario se creará automáticamente con su perfil asignado!

---

## 🔑 Credenciales del Administrador por Defecto

```
Email: admin@hotel.com
Password: Admin123!
```

⚠️ **IMPORTANTE**: Cambia esta contraseña después del primer inicio de sesión.

### Para cambiar la contraseña:
1. Ve al Dashboard de Supabase
2. **Authentication** → **Users**
3. Busca tu usuario
4. Click en los tres puntos → **Reset Password**

---

## 👥 Tipos de Usuarios

### 🔐 ADMIN (Administrador)
- Acceso completo a todas las funciones
- Crear, editar y eliminar usuarios
- Gestionar salones
- Gestionar reservas, clientes
- Cambiar roles de usuarios

### 👤 OPERADOR
- Ver dashboard y calendario
- Crear y editar reservas
- Gestionar clientes
- Ver salones (solo lectura)
- **NO** puede gestionar usuarios
- **NO** puede eliminar salones

---

## 🚨 Solución de Problemas

### No puedo crear el usuario en SQL Editor
**Causa**: Algunos comandos de auth no funcionan en SQL Editor.
**Solución**: Usa el Dashboard de Supabase (Authentication → Users) - Opción recomendada.

### El usuario se creó pero no puedo iniciar sesión
**Causa**: Falta el perfil en la tabla `perfiles`.
**Solución**: Ejecuta el INSERT del Paso 3 con el UUID correcto.

### Error: "Usuario sin perfil asignado"
**Causa**: El usuario existe en Auth pero no tiene perfil.
**Solución**: 
1. Ve a **SQL Editor**
2. Ejecuta:
```sql
INSERT INTO public.perfiles (user_id, nombre, rol) 
VALUES ('UUID-DEL-USUARIO', 'Nombre Usuario', 'ADMIN');
```

### Olvidé la contraseña del admin
**Solución**:
1. Dashboard de Supabase → Authentication → Users
2. Busca el usuario admin
3. Click en los tres puntos → **Reset Password**
4. Envía el link de reset (o cambia directamente si tienes acceso)

---

## 📝 Notas Importantes

1. **Primer Usuario**: Debe crearse via Dashboard de Supabase
2. **Usuarios Siguientes**: Pueden crearse desde la app (si eres ADMIN)
3. **Email Auto-confirmado**: Los usuarios se crean con email confirmado automáticamente
4. **No hay servidor de email**: Por eso no se envían correos de confirmación
5. **Contraseñas**: Mínimo 6 caracteres requeridos

---

## ✅ Checklist de Configuración

- [ ] Ejecuté el script `database-setup.sql` completo
- [ ] Creé el usuario admin via Dashboard
- [ ] Copié el User UID
- [ ] Inserté el perfil con el UUID correcto
- [ ] Probé iniciar sesión
- [ ] Accedí al panel de administración
- [ ] (Opcional) Cambié la contraseña por defecto
- [ ] (Opcional) Creé usuarios adicionales desde la app

---

**¿Todo listo?** ¡Empieza a gestionar tus reservas! 🎉
