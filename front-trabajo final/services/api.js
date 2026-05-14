/**
 * Servicio de API - Centraliza todas las llamadas al backend
 * Base URL: http://localhost:3000/api
 */

const API_URL = 'http://localhost:3000/api';

// =====================================================
// UTILIDADES
// =====================================================

class APIError extends Error {
    constructor(message, status, data) {
        super(message);
        this.status = status;
        this.data = data;
    }
}

async function fetchAPI(endpoint, options = {}) {
    const url = `${API_URL}${endpoint}`;
    
    const defaultHeaders = {
        'Content-Type': 'application/json',
    };

    const token = localStorage.getItem('token');
    if (token) {
        defaultHeaders['Authorization'] = `Bearer ${token}`;
    }

    const config = {
        headers: {
            ...defaultHeaders,
            ...options.headers,
        },
        ...options,
    };

    try {
        const response = await fetch(url, config);
        const data = await response.json();

        if (!response.ok) {
            throw new APIError(
                data.message || 'Error en la solicitud',
                response.status,
                data
            );
        }

        return data;
    } catch (error) {
        if (error instanceof APIError) {
            throw error;
        }
        throw new APIError(
            error.message || 'Error de conexión',
            0,
            error
        );
    }
}

// =====================================================
// AUTENTICACIÓN (LOGIN)
// =====================================================

const authAPI = {
    login: async (usuario, contrasena) => {
        return fetchAPI('/login', {
            method: 'POST',
            body: JSON.stringify({ usuario, contrasena })
        });
    }
};

// =====================================================
// PRODUCTOS (CRUD)
// =====================================================

const productosAPI = {
    // GET todos los productos
    getAll: async () => {
        return fetchAPI('/productos', { method: 'GET' });
    },

    // GET producto por ID
    getById: async (id) => {
        return fetchAPI(`/productos/${id}`, { method: 'GET' });
    },

    // POST crear producto
    create: async (producto) => {
        return fetchAPI('/productos', {
            method: 'POST',
            body: JSON.stringify(producto)
        });
    },

    // PUT actualizar producto
    update: async (id, producto) => {
        return fetchAPI(`/productos/${id}`, {
            method: 'PUT',
            body: JSON.stringify(producto)
        });
    },

    // DELETE eliminar producto
    delete: async (id) => {
        return fetchAPI(`/productos/${id}`, {
            method: 'DELETE'
        });
    }
};

// =====================================================
// CLIENTES (CRUD)
// =====================================================

const clientesAPI = {
    // GET todos los clientes
    getAll: async () => {
        return fetchAPI('/clientes', { method: 'GET' });
    },

    // GET cliente por ID
    getById: async (id) => {
        return fetchAPI(`/clientes/${id}`, { method: 'GET' });
    },

    // POST crear cliente
    create: async (cliente) => {
        return fetchAPI('/clientes', {
            method: 'POST',
            body: JSON.stringify(cliente)
        });
    },

    // PUT actualizar cliente
    update: async (id, cliente) => {
        return fetchAPI(`/clientes/${id}`, {
            method: 'PUT',
            body: JSON.stringify(cliente)
        });
    },

    // DELETE eliminar cliente
    delete: async (id) => {
        return fetchAPI(`/clientes/${id}`, {
            method: 'DELETE'
        });
    }
};

// =====================================================
// PEDIDOS (CRUD + CAMBIO DE ESTADO)
// =====================================================

const pedidosAPI = {
    // GET todos los pedidos
    getAll: async () => {
        return fetchAPI('/pedidos', { method: 'GET' });
    },

    // GET pedido por ID
    getById: async (id) => {
        return fetchAPI(`/pedidos/${id}`, { method: 'GET' });
    },

    // POST crear pedido
    create: async (pedido) => {
        return fetchAPI('/pedidos', {
            method: 'POST',
            body: JSON.stringify(pedido)
        });
    },

    // PUT actualizar pedido
    update: async (id, pedido) => {
        return fetchAPI(`/pedidos/${id}`, {
            method: 'PUT',
            body: JSON.stringify(pedido)
        });
    },

    // PATCH cambiar estado del pedido
    updateEstado: async (id, estado) => {
        return fetchAPI(`/pedidos/${id}/estado`, {
            method: 'PATCH',
            body: JSON.stringify({ estado })
        });
    },

    // DELETE eliminar pedido
    delete: async (id) => {
        return fetchAPI(`/pedidos/${id}`, {
            method: 'DELETE'
        });
    }
};

// =====================================================
// DETALLE DE PEDIDO (CRUD)
// =====================================================

const detallePedidoAPI = {
    // GET todos los detalles
    getAll: async () => {
        return fetchAPI('/detalle-pedido', { method: 'GET' });
    },

    // GET detalles por ID
    getById: async (id) => {
        return fetchAPI(`/detalle-pedido/${id}`, { method: 'GET' });
    },

    // POST crear detalle
    create: async (detalle) => {
        return fetchAPI('/detalle-pedido', {
            method: 'POST',
            body: JSON.stringify(detalle)
        });
    },

    // PUT actualizar detalle
    update: async (id, detalle) => {
        return fetchAPI(`/detalle-pedido/${id}`, {
            method: 'PUT',
            body: JSON.stringify(detalle)
        });
    },

    // DELETE eliminar detalle
    delete: async (id) => {
        return fetchAPI(`/detalle-pedido/${id}`, {
            method: 'DELETE'
        });
    }
};

// =====================================================
// USUARIOS/ROLES (CRUD)
// =====================================================

const usuariosAPI = {
    // GET todos los usuarios
    getAll: async () => {
        return fetchAPI('/usuarios', { method: 'GET' });
    },

    // GET usuario por ID
    getById: async (id) => {
        return fetchAPI(`/usuarios/${id}`, { method: 'GET' });
    },

    // POST crear usuario
    create: async (usuario) => {
        return fetchAPI('/usuarios', {
            method: 'POST',
            body: JSON.stringify(usuario)
        });
    },

    // PUT actualizar usuario
    update: async (id, usuario) => {
        return fetchAPI(`/usuarios/${id}`, {
            method: 'PUT',
            body: JSON.stringify(usuario)
        });
    },

    // DELETE eliminar usuario
    delete: async (id) => {
        return fetchAPI(`/usuarios/${id}`, {
            method: 'DELETE'
        });
    }
};

// Exportar todas las APIs
const api = {
    auth: authAPI,
    productos: productosAPI,
    clientes: clientesAPI,
    pedidos: pedidosAPI,
    detallePedido: detallePedidoAPI,
    usuarios: usuariosAPI,
    APIError
};
