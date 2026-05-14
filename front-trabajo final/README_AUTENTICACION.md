# 🔐 Sistema de Autenticación - Sufragio Connect

## Descripción

He creado un sistema completo de **Login y Registro** que se ejecuta **antes de acceder a la página principal (index.html)**. Mantiene la estética de tu página con los colores café/marrón.

---

## 📁 Archivos Creados

### 1. **login.html**
- Página de inicio de sesión
- Campos: Email y Contraseña
- Opción "Recuérdame"
- Enlace a página de registro

### 2. **registro.html**
- Página de registro de nuevos usuarios
- Campos: Nombre Completo, Email, Teléfono, Contraseña (confirmación)
- Aceptación de términos y condiciones
- Validaciones de contraseña mínima (8 caracteres)

### 3. **auth.js**
- Lógica de autenticación
- Funciones: `handleLogin()`, `handleRegistro()`, `cerrarSesion()`
- Almacenamiento local en `localStorage`
- Manejo de alertas visuales

---

## 🎨 Características de Diseño

✅ **Mantiene la estética** de tu página principal:
- Colores principales: #8b2f22 (marrón oscuro), #fff3e5 (crema)
- Tipografía: Inter
- Componentes con sombras y bordes redondeados
- Degradados similares a la página principal

✅ **Elementos de UI:**
- Formularios con estilos personalizados
- Botones con hover effects
- Decoraciones de fondo
- Inputs con validación visual
- Alertas emergentes de éxito/error

---

## 🔄 Flujo de Autenticación

```
Usuario intenta acceder a index.html
        ↓
Verificación en Index.js (función verificarAutenticacion)
        ↓
¿Tiene token en localStorage?
        ├─ NO → Redirige a login.html
        └─ SÍ → Accede a index.html
```

---

## 💾 Datos Almacenados

En `localStorage` se guardan:
```javascript
{
    token: "local_token_xxxxx",
    usuario: {
        email: "usuario@example.com",
        nombre: "Nombre del Usuario"
    }
}
```

---

## 🛑 Cerrar Sesión

- Botón 🚪 en la esquina superior derecha
- Elimina datos de `localStorage`
- Redirige a login.html

---

## 🔧 Personalización

### Para usar una API real:
En **auth.js**, modifica las URLs:
```javascript
const API_URL = 'http://tu-servidor.com/api'; // Cambia esto
```

Las funciones envían requests POST a:
- `POST /api/login` - Para iniciar sesión
- `POST /api/registro` - Para registrarse

### Estructura esperada de respuesta:
```json
{
    "token": "jwt_token_here",
    "usuario": {
        "email": "usuario@example.com",
        "nombre": "Nombre del Usuario"
    }
}
```

---

## 📱 Responsive Design

- ✅ Optimizado para móviles
- ✅ Breakpoint en 480px
- ✅ Formularios adaptables

---

## ⚙️ Notas Importantes

1. **Sin API**: El sistema funciona en modo "offline" permitiendo login con cualquier email
2. **Token**: En desarrollo usa un token local (`local_token_` + timestamp)
3. **Validaciones**: Frontend completo (usa Backend para seguridad real)
4. **LocalStorage**: Los datos persisten hasta limpiar navegador o cerrar sesión

---

## 📋 Flujo Completo

1. Usuario abre `index.html` → Se redirecciona a `login.html`
2. Crea cuenta en `registro.html` o inicia sesión en `login.html`
3. Datos guardados en `localStorage`
4. Redirige a `index.html`
5. Puede cerrar sesión con botón 🚪

---

## 🎯 Próximos Pasos

Para implementar en producción:

1. **Crear Backend** (Node.js, Python, PHP, etc.)
2. **Configurar Base de Datos** (MongoDB, MySQL, PostgreSQL)
3. **Implementar JWT** para tokens seguros
4. **Hash Contraseñas** (bcrypt, argon2)
5. **HTTPS** obligatorio
6. **Validaciones del lado del servidor**

---

¡Tu sistema de autenticación está listo! 🎉
