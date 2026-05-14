# 📊 TABLAS MYSQL REQUERIDAS - SUFRAGIO CONNECT

## Resumen Ejecutivo
Se requieren **7 tablas** para el funcionamiento completo del sistema de comunicados y excusas escolares. Cópya y pega estos comandos en MySQL directamente.

---

## SQL PARA CREAR TODAS LAS TABLAS

```sql
-- Asegúrate de tener la BD creada
CREATE DATABASE IF NOT EXISTS sufragio_db;
USE sufragio_db;

-- =====================================
-- TABLA 1: usuarios (Autenticación)
-- =====================================
CREATE TABLE IF NOT EXISTS usuarios (
    id INT PRIMARY KEY AUTO_INCREMENT,
    usuario VARCHAR(50) NOT NULL UNIQUE,
    correo VARCHAR(100) NOT NULL UNIQUE,
    contrasena VARCHAR(255) NOT NULL,
    rol ENUM('cliente', 'administrador') DEFAULT 'cliente',
    nombre_completo VARCHAR(150),
    estado ENUM('activo', 'inactivo') DEFAULT 'activo',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_usuario (usuario),
    INDEX idx_correo (correo),
    INDEX idx_rol (rol)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =====================================
-- TABLA 2: estudiantes
-- =====================================
CREATE TABLE IF NOT EXISTS estudiantes (
    id INT PRIMARY KEY AUTO_INCREMENT,
    nombre VARCHAR(100) NOT NULL,
    apellido VARCHAR(100) NOT NULL,
    grado VARCHAR(50),
    documento VARCHAR(20) UNIQUE,
    correo VARCHAR(100),
    telefono VARCHAR(20),
    acudiente_nombre VARCHAR(150),
    acudiente_telefono VARCHAR(20),
    acudiente_correo VARCHAR(100),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_documento (documento),
    INDEX idx_grado (grado)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =====================================
-- TABLA 3: coordinadores_destinatarios
-- =====================================
CREATE TABLE IF NOT EXISTS coordinadores_destinatarios (
    id INT PRIMARY KEY AUTO_INCREMENT,
    nombre_coordinador VARCHAR(150) NOT NULL,
    cargo VARCHAR(100),
    correo VARCHAR(100) NOT NULL,
    telefono VARCHAR(20),
    departamento VARCHAR(100),
    activo BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_correo (correo),
    INDEX idx_departamento (departamento)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =====================================
-- TABLA 4: plantillas_comunicados
-- =====================================
CREATE TABLE IF NOT EXISTS plantillas_comunicados (
    id INT PRIMARY KEY AUTO_INCREMENT,
    titulo VARCHAR(150) NOT NULL,
    tipo ENUM('excusa_medica', 'permiso_salida', 'justificacion', 'comunicado_general', 'otro') NOT NULL,
    asunto VARCHAR(200),
    cuerpo LONGTEXT NOT NULL,
    creada_por INT,
    es_predeterminada BOOLEAN DEFAULT FALSE,
    activa BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (creada_por) REFERENCES usuarios (id) ON DELETE SET NULL,
    INDEX idx_tipo (tipo)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =====================================
-- TABLA 5: mensajes_comunicados
-- =====================================
CREATE TABLE IF NOT EXISTS mensajes_comunicados (
    id INT PRIMARY KEY AUTO_INCREMENT,
    id_usuario INT NOT NULL,
    id_estudiante INT,
    id_coordinador_destinatario INT NOT NULL,
    id_plantilla INT,
    asunto VARCHAR(200) NOT NULL,
    cuerpo LONGTEXT NOT NULL,
    estado ENUM('pendiente', 'enviado', 'revisado', 'rechazado') DEFAULT 'pendiente',
    fecha_envio TIMESTAMP NULL,
    notas_coordinador TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (id_usuario) REFERENCES usuarios (id) ON DELETE CASCADE,
    FOREIGN KEY (id_estudiante) REFERENCES estudiantes (id) ON DELETE SET NULL,
    FOREIGN KEY (id_coordinador_destinatario) REFERENCES coordinadores_destinatarios (id) ON DELETE RESTRICT,
    FOREIGN KEY (id_plantilla) REFERENCES plantillas_comunicados (id) ON DELETE SET NULL,
    INDEX idx_usuario (id_usuario),
    INDEX idx_estado (estado),
    INDEX idx_fecha (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =====================================
-- TABLA 6: adjuntos_certificados
-- =====================================
CREATE TABLE IF NOT EXISTS adjuntos_certificados (
    id INT PRIMARY KEY AUTO_INCREMENT,
    id_mensaje INT NOT NULL,
    nombre_archivo VARCHAR(255) NOT NULL,
    ruta_archivo VARCHAR(500) NOT NULL,
    tipo_documento ENUM('certificado_medico', 'autorizacion', 'otro_documento') DEFAULT 'otro_documento',
    tamaño_bytes INT,
    fecha_carga TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (id_mensaje) REFERENCES mensajes_comunicados (id) ON DELETE CASCADE,
    INDEX idx_mensaje (id_mensaje)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =====================================
-- TABLA 7: historial_seguimiento
-- =====================================
CREATE TABLE IF NOT EXISTS historial_seguimiento (
    id INT PRIMARY KEY AUTO_INCREMENT,
    id_mensaje INT NOT NULL,
    estado_anterior VARCHAR(50),
    estado_nuevo VARCHAR(50),
    cambio_por INT,
    notas TEXT,
    fecha_cambio TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (id_mensaje) REFERENCES mensajes_comunicados (id) ON DELETE CASCADE,
    FOREIGN KEY (cambio_por) REFERENCES usuarios (id) ON DELETE SET NULL,
    INDEX idx_mensaje (id_mensaje),
    INDEX idx_fecha (fecha_cambio)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
```

---

## Tabla de Referencia Rápida

| # | Nombre Tabla | Propósito | Campos Clave | FK (Relaciones) |
|---|---|---|---|---|
| 1 | `productos` | Catálogo de items | id, nombre, precio, stock | - |
| 2 | `clientes` | Datos de clientes | id_cliente, email, nombre | - |
| 3 | `roles` | Usuarios del sistema | id, usuario, contrasena | - |
| 4 | `pedido` | Órdenes/Pedidos | id, id_cliente, estado | FK → clientes |
| 5 | `detalle_pedido` | Líneas de pedido | id, id_pedido, id_producto | FK → pedido, productos |

---

## Insertar Datos de Prueba

```sql
-- Usuarios por defecto
INSERT INTO roles (rol, usuario, contrasena) VALUES
('administrador', 'admin', 'admin12345'),
('vendedor', 'vendedor', 'vendedor123');

-- Clientes de ejemplo
INSERT INTO clientes (nombre, apellido, email, celular, direccion, direccion2, descripcion) VALUES
('Alan', 'Brito', 'alan@gmail.com', '3234456789', 'Calle 123', 'Apto 5', 'Cliente premium'),
('María', 'García', 'maria@gmail.com', '3214567890', 'Cra 45', 'Casa 2', 'Cliente regular');

-- Productos de ejemplo
INSERT INTO productos (nombre, descripcion, precio, stock, imagen) VALUES
('Perro Caliente', 'Sin ripio y sin huevo', 22000, 20, 'https://via.placeholder.com/300'),
('Hamburguesa', 'Doble carne', 30000, 5, 'https://via.placeholder.com/300'),
('Arepa', 'Rellena de queso', 8000, 50, 'https://via.placeholder.com/300');
```

---

## ✅ Pasos Para Implementar

1. Abre **MySQL Workbench** o **phpMyAdmin**
2. Copia y pega TODO el código SQL anterior
3. Ejecuta (Ctrl+Enter)
4. Verifica que las 5 tablas aparezcan en la BD

---

## 🔗 Relaciones Entre Tablas

```
┌─────────────┐
│  productos  │ (id)
└──────┬──────┘
       │
       │ (id_producto)
       │
    ┌──▼─────────────────┐
    │ detalle_pedido      │
    │ (líneas de pedido)  │
    └──┬──────────────────┘
       │ (id_pedido)
       │
    ┌──▼─────────┐
    │   pedido    │
    │  (órdenes)  │
    └──┬──────────┘
       │ (id_cliente)
       │
    ┌──▼─────────┐
    │  clientes   │
    └─────────────┘

┌─────────┐
│  roles  │ (Usuarios/Login)
└─────────┘
```

---

## Notas Importantes

⚠️ **ANTES de ejecutar:**
- Asegúrate de tener MySQL corriendo
- La BD `tienda_db` debe existir
- Usa `utf8mb4_unicode_ci` para soporte completo de caracteres

💾 **Las tablas incluyen:**
- Timestamps automáticos (created_at, updated_at)
- Índices para optimizar búsquedas
- Foreign Keys para integridad referencial
- Charset UTF8MB4 para caracteres especiales

🔐 **Seguridad:**
- Las contraseñas en la tabla `roles` están en texto plano (⚠️ cambiar en producción)
- En producción, usar bcrypt o argon2 para hashear contraseñas

---

**¡Todas las tablas listas para usar!** 🎉
