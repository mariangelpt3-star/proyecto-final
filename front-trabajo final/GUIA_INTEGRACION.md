# 🔌 GUÍA COMPLETA DE INTEGRACIÓN FRONTEND-BACKEND

## 📋 CONTENIDO
1. [Tablas MySQL a Crear](#tablas-mysql)
2. [Estructura del Proyecto](#estructura)
3. [Configuración del Backend](#backend)
4. [Configuración del Frontend](#frontend)
5. [Endpoints Disponibles](#endpoints)
6. [Flujos de Trabajo](#flujos)
7. [Checklist de Verificación](#checklist)

---

## <a name="tablas-mysql"></a> 📊 TABLAS MYSQL A CREAR

### **Importante**: Ejecuta estos comandos en MySQL ANTES de correr la aplicación

```sql
-- =============================
-- 1. TABLA: productos
-- =============================
CREATE TABLE IF NOT EXISTS productos (
    id INT PRIMARY KEY AUTO_INCREMENT,
    nombre VARCHAR(100) NOT NULL,
    descripcion VARCHAR(255),
    precio DECIMAL(10, 2) NOT NULL,
    stock INT NOT NULL DEFAULT 0,
    imagen VARCHAR(255),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_nombre (nombre)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =============================
-- 2. TABLA: clientes
-- =============================
CREATE TABLE IF NOT EXISTS clientes (
    id_cliente INT PRIMARY KEY AUTO_INCREMENT,
    nombre VARCHAR(100) NOT NULL,
    apellido VARCHAR(100) NOT NULL,
    email VARCHAR(100) NOT NULL UNIQUE,
    celular VARCHAR(20) NOT NULL,
    direccion VARCHAR(150) NOT NULL,
    direccion2 VARCHAR(150),
    descripcion VARCHAR(255),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_email (email)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =============================
-- 3. TABLA: roles (Usuarios)
-- =============================
CREATE TABLE IF NOT EXISTS roles (
    id INT PRIMARY KEY AUTO_INCREMENT,
    rol VARCHAR(50) NOT NULL,
    usuario VARCHAR(50) NOT NULL UNIQUE,
    contrasena VARCHAR(100) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =============================
-- 4. TABLA: pedido
-- =============================
CREATE TABLE IF NOT EXISTS pedido (
    id INT PRIMARY KEY AUTO_INCREMENT,
    id_cliente INT NOT NULL,
    descuento DECIMAL(10, 2) DEFAULT 0,
    metodo_pago VARCHAR(50) NOT NULL,
    aumento DECIMAL(10, 2) DEFAULT 0,
    estado VARCHAR(50) DEFAULT 'pendiente',
    fecha TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (id_cliente) REFERENCES clientes (id_cliente) ON DELETE CASCADE,
    INDEX idx_cliente (id_cliente)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =============================
-- 5. TABLA: detalle_pedido
-- =============================
CREATE TABLE IF NOT EXISTS detalle_pedido (
    id INT PRIMARY KEY AUTO_INCREMENT,
    id_pedido INT NOT NULL,
    id_producto INT NOT NULL,
    precio DECIMAL(10, 2) NOT NULL,
    cantidad INT NOT NULL,
    FOREIGN KEY (id_pedido) REFERENCES pedido (id) ON DELETE CASCADE,
    FOREIGN KEY (id_producto) REFERENCES productos (id) ON DELETE CASCADE,
    INDEX idx_pedido (id_pedido),
    INDEX idx_producto (id_producto)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =============================
-- INSERTS DE PRUEBA
-- =============================

-- Usuarios por defecto
INSERT INTO roles (rol, usuario, contrasena) VALUES
('administrador', 'admin', 'admin12345'),
('vendedor', 'vendedor', 'vendedor123');

-- Clientes de ejemplo
INSERT INTO clientes (nombre, apellido, email, celular, direccion, direccion2, descripcion) VALUES
('Alan', 'Brito', 'alan@gmail.com', '3234456789', 'Calle 123', 'Apto 5', 'Cliente premium'),
('María', 'García', 'maria@gmail.com', '3214567890', 'Cra 45', 'Casa 2', 'Cliente reguler');

-- Productos de ejemplo
INSERT INTO productos (nombre, descripcion, precio, stock, imagen) VALUES
('Perro Caliente', 'Sin ripio y sin huevo', 22000, 20, 'https://via.placeholder.com/300'),
('Hamburguesa', 'Doble carne', 30000, 5, 'https://via.placeholder.com/300'),
('Arepa', 'Rellena de queso', 8000, 50, 'https://via.placeholder.com/300');
```

**Resumen de Tablas:**
| Tabla | Propósito |
|-------|----------|
| `productos` | Catálogo de productos/servicios |
| `clientes` | Base de datos de clientes |
| `roles` | Usuarios del sistema (administrador, vendedor) |
| `pedido` | Órdenes de compra |
| `detalle_pedido` | Detalles de cada línea en un pedido |

---

## <a name="estructura"></a> 📁 ESTRUCTURA DEL PROYECTO

### Frontend (c:\Users\desarrollo\Desktop\front-trabajo final)
```
├── index.html              # Página principal (requiere login)
├── login.html              # Página de login
├── registro.html           # Página de registro
├── Index.js                # Lógica principal CRUD
├── auth.js                 # Lógica de autenticación
├── style.css               # Estilos (login + app)
├── services/
│   ├── api.js              # Funciones para consumir API
│   └── utils.js            # Funciones utilitarias
└── README_AUTENTICACION.md # Documentación de auth

### Backend (c:\Users\desarrollo\Desktop\BACKEND_TIENDA_NODE_MYSQL)
├── server.js               # Servidor principal
├── .env                    # Configuración de BD
├── package.json            # Dependencias
├── src/
│   ├── routes/             # Rutas de API
│   ├── controllers/        # Lógica de controladores
│   ├── database/           # Conexión y inicialización
│   └── utils/              # Utilidades
└── scripts/
    └── init-db.js          # Script para iniciar BD
```

---

## <a name="backend"></a> ⚙️ CONFIGURACIÓN DEL BACKEND

### 1. Instalar Dependencias
```bash
cd c:\Users\desarrollo\Desktop\BACKEND_TIENDA_NODE_MYSQL
npm install
```

### 2. Configurar .env
```env
# Configuración de MySQL
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=          # (Vacío si no tiene contraseña)
DB_NAME=tienda_db

# Puerto del servidor
PORT=3000

# Entorno
NODE_ENV=development
```

### 3. Crear Base de Datos
En MySQL:
```sql
CREATE DATABASE IF NOT EXISTS tienda_db;
```

Luego ejecutar los comandos SQL del archivo anterior.

### 4. Iniciar el Backend
```bash
npm run dev        # Con nodemon (desarrollo)
# o
npm start          # Producción
```

**Debe mostrar:**
```
🚀 Servidor corriendo en http://localhost:3000
📚 API Base URL: http://localhost:3000/api
💾 Base de datos MySQL: tienda_db
```

---

## <a name="frontend"></a> 🎨 CONFIGURACIÓN DEL FRONTEND

### 1. Archivos Necesarios Creados
✅ `services/api.js` - Centraliza todas las llamadas API
✅ `services/utils.js` - Funciones utilitarias
✅ `auth.js` - Actualizado para usar backend en puerto 3000
✅ `Index.js` - Nuevo sistema CRUD

### 2. No Requiere Dependencias
El frontend es vanilla JavaScript, solo abre en navegador.

### 3. Abrir Aplicación
```bash
# Opción 1: Abrir directamente
cd c:\Users\desarrollo\Desktop\front-trabajo final
# Abre index.html en el navegador (pero se redirige a login.html)

# Opción 2: Usar Live Server (recomendado)
# En VS Code: Click derecho en login.html > Open with Live Server
```

---

## <a name="endpoints"></a> 🔌 ENDPOINTS DISPONIBLES

### Autenticación
- **POST** `/api/login`
  - Body: `{ usuario, contrasena }`
  - Response: `{ id, rol, usuario }`

### Productos
- **GET** `/api/productos` - Obtener todos
- **GET** `/api/productos/:id` - Obtener uno
- **POST** `/api/productos` - Crear
- **PUT** `/api/productos/:id` - Actualizar
- **DELETE** `/api/productos/:id` - Eliminar

### Clientes
- **GET** `/api/clientes` - Obtener todos
- **GET** `/api/clientes/:id` - Obtener uno
- **POST** `/api/clientes` - Crear
- **PUT** `/api/clientes/:id` - Actualizar
- **DELETE** `/api/clientes/:id` - Eliminar

### Pedidos
- **GET** `/api/pedidos` - Obtener todos
- **GET** `/api/pedidos/:id` - Obtener uno
- **POST** `/api/pedidos` - Crear
- **PUT** `/api/pedidos/:id` - Actualizar
- **PATCH** `/api/pedidos/:id/estado` - Cambiar estado
- **DELETE** `/api/pedidos/:id` - Eliminar

### Detalles de Pedido
- **GET** `/api/detalle-pedido` - Obtener todos
- **POST** `/api/detalle-pedido` - Crear
- **DELETE** `/api/detalle-pedido/:id` - Eliminar

### Usuarios
- **GET** `/api/usuarios` - Obtener todos
- **POST** `/api/usuarios` - Crear
- **PUT** `/api/usuarios/:id` - Actualizar
- **DELETE** `/api/usuarios/:id` - Eliminar

---

## <a name="flujos"></a> 🔄 FLUJOS DE TRABAJO

### Flujo de Autenticación
```
Usuario → login.html
        ↓
   Ingresa credenciales
        ↓
Backend POST /api/login → Valida en tabla 'roles'
        ↓
   Si OK: Guarda token en localStorage
        ↓
   Redirige a index.html
        ↓
index.html → Verifica token → Carga datos desde backend
```

### Flujo de Creación de Pedido
```
Usuario selecciona:
  - Producto (de tabla productos)
  - Cliente (de tabla clientes)
  - Asunto y descripción
        ↓
Click "Enviar Mensaje"
        ↓
Frontend llama: api.pedidos.create()
        ↓
Backend POST /api/pedidos → Inserta en tabla 'pedido'
        ↓
Frontend llama: api.detallePedido.create()
        ↓
Backend POST /api/detalle-pedido → Inserta en tabla 'detalle_pedido'
        ↓
Mensaje de éxito, recarga datos
```

---

## <a name="checklist"></a> ✅ CHECKLIST DE VERIFICACIÓN

### Base de Datos MySQL
- [ ] MySQL está corriendo en puerto 3306
- [ ] Base de datos `tienda_db` creada
- [ ] Todas 5 tablas creadas (productos, clientes, roles, pedido, detalle_pedido)
- [ ] Datos de prueba insertados
- [ ] Usuario admin/admin12345 existe en tabla roles

### Backend
- [ ] Archivo `.env` configurado correctamente
- [ ] `npm install` ejecutado
- [ ] Servidor corre en `http://localhost:3000`
- [ ] GET `http://localhost:3000` retorna mensaje de bienvenida
- [ ] Puedes hacer POST a `/api/login` con admin/admin12345

### Frontend
- [ ] Archivos `services/api.js` y `services/utils.js` existen
- [ ] `auth.js` actualizado con BACKEND_URL = 'http://localhost:3000'
- [ ] `Index.js` es el nuevo archivo CRUD
- [ ] Todos los HTML importan los scripts correctamente
- [ ] Live Server está habilitado o sirves los archivos HTTP

### Integración
- [ ] [ ] Puedo acceder a login.html desde navegador
- [ ] Puedo iniciar sesión con admin/admin12345
- [ ] Dashboard muestra conteos correctamente
- [ ] Puedo crear un nuevo pedido desde el formulario
- [ ] Los datos aparecen en la BD de MySQL

---

## 🚀 INICIO RÁPIDO

### Terminal 1 - Backend
```bash
cd c:\Users\desarrollo\Desktop\BACKEND_TIENDA_NODE_MYSQL
npm run dev
```

### Terminal 2 - Frontend (o VS Code Live Server)
```bash
cd c:\Users\desarrollo\Desktop\front-trabajo final
# Abre login.html en navegador o usa Live Server
```

### Login
- **Usuario:** admin
- **Contraseña:** admin12345

---

## 📝 NOTAS IMPORTANTES

1. **CORS Habilitado**: El backend tiene CORS configurado para aceptar requests del frontend
2. **LocalStorage**: Los tokens se guardan en localStorage del navegador
3. **Sincronización**: Todos los CRUD se comunican directamente con la BD vía API
4. **Errores**: Revisa la consola del navegador (F12) y logs del servidor Node.js

---

## ❓ SOLUCIÓN DE PROBLEMAS

### Error: "Cannot POST /api/login"
→ Verifica que el backend está corriendo en puerto 3000

### Error: "ECONNREFUSED"
→ Backend no está iniciado, ejecuta `npm run dev`

### Error: "Unknown database"
→ Crea la BD: `CREATE DATABASE tienda_db;`

### Tabla no existe
→ Ejecuta todos los comandos SQL del archivo anterior

### Frontend no ve cambios
→ Limpia caché: Ctrl+Shift+Delete en navegador

---

**¡Sistema Completamente Integrado y Listo para Usar! 🎉**
