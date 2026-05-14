// ===== VERIFICACIÓN DE AUTENTICACIÓN =====
(function verificarAutenticacion() {
    const token = localStorage.getItem('token');
    const usuario = localStorage.getItem('usuario');
    
    if (!token || !usuario) {
        localStorage.clear();
        window.location.replace('login.html');
        return;
    }
})();

// ===== DATOS GLOBALES =====
let productosData = [];
let clientesData = [];
let pedidosData = [];
let detallesPedidoData = [];

// ===== INICIALIZAR APLICACIÓN =====
document.addEventListener('DOMContentLoaded', async function() {
    await cargarDatos();
    inicializarEventos();
});

// ===== CARGAR DATOS DEL BACKEND =====
async function cargarDatos() {
    mostrarLoader(true);
    try {
        const [productos, clientes, pedidos] = await Promise.all([
            api.productos.getAll().catch(() => []),
            api.clientes.getAll().catch(() => []),
            api.pedidos.getAll().catch(() => [])
        ]);
        
        productosData = Array.isArray(productos) ? productos : [];
        clientesData = Array.isArray(clientes) ? clientes : [];
        pedidosData = Array.isArray(pedidos) ? pedidos : [];
        
        actualizarDashboard();
        poblarSelects();
    } catch (error) {
        console.error('Error cargando datos:', error);
    } finally {
        mostrarLoader(false);
    }
}

// ===== ACTUALIZAR DASHBOARD =====
function actualizarDashboard() {
    const enviados = pedidosData.filter(p => p.estado === 'enviado').length;
    const enRevision = pedidosData.filter(p => p.estado === 'en_revision').length;
    const pendientes = pedidosData.filter(p => p.estado === 'pendiente').length;
    
    document.getElementById('countSent').textContent = enviados;
    document.getElementById('countReview').textContent = enRevision;
    document.getElementById('countPending').textContent = pendientes;
    
    if (document.getElementById('countSentCompact')) {
        document.getElementById('countSentCompact').textContent = enviados;
        document.getElementById('countReviewCompact').textContent = enRevision;
        document.getElementById('countPendingCompact').textContent = pendientes;
    }
}

// ===== POBLAR SELECTS =====
function poblarSelects() {
    // Productos
    const messageTypeEl = document.getElementById('messageType');
    if (messageTypeEl) {
        messageTypeEl.innerHTML = '<option value="">Seleccionar producto...</option>';
        productosData.forEach(prod => {
            const opt = document.createElement('option');
            opt.value = prod.id;
            opt.textContent = `${prod.nombre} - ${formatoMoneda(prod.precio)}`;
            messageTypeEl.appendChild(opt);
        });
    }
    
    // Clientes
    const recipientEl = document.getElementById('recipient');
    if (recipientEl) {
        recipientEl.innerHTML = '<option value="">Seleccionar cliente...</option>';
        clientesData.forEach(cliente => {
            const opt = document.createElement('option');
            opt.value = cliente.id_cliente;
            opt.textContent = `${cliente.nombre} ${cliente.apellido}`;
            recipientEl.appendChild(opt);
        });
    }
}

// ===== INICIALIZAR EVENTOS =====
function inicializarEventos() {
    // Navegación de menú
    const menuItems = document.querySelectorAll('.menu-item');
    const pages = document.querySelectorAll('.page');
    
    menuItems.forEach((item, index) => {
        item.addEventListener('click', function() {
            menuItems.forEach(m => m.classList.remove('active'));
            pages.forEach(p => p.classList.remove('active'));
            
            this.classList.add('active');
            if (pages[index]) {
                pages[index].classList.add('active');
            }
        });
    });
    
    // Botones de envío y reset
    const sendButton = document.getElementById('sendButton');
    const resetButton = document.getElementById('resetButton');
    
    if (sendButton) {
        sendButton.addEventListener('click', crearPedidoDesdeFormulario);
    }
    
    if (resetButton) {
        resetButton.addEventListener('click', () => {
            document.getElementById('messageType').value = '';
            document.getElementById('recipient').value = '';
            document.getElementById('subject').value = '';
            document.getElementById('body').value = '';
        });
    }
    
    // Eventos de configuración si existen
    const saveContactButton = document.getElementById('saveContactButton');
    if (saveContactButton) {
        saveContactButton.addEventListener('click', guardarConfiguracion);
    }
}

// ===== CREAR PEDIDO DESDE FORMULARIO =====
async function crearPedidoDesdeFormulario() {
    const producto = document.getElementById('messageType').value;
    const cliente = document.getElementById('recipient').value;
    const asunto = document.getElementById('subject').value;
    const cuerpo = document.getElementById('body').value;
    
    if (!producto || !cliente || !asunto || !cuerpo) {
        mostrarAlerta('Completa todos los campos', 'error');
        return;
    }
    
    mostrarLoader(true);
    try {
        // Crear pedido
        const resultadoPedido = await api.pedidos.create({
            id_cliente: parseInt(cliente),
            metodo_pago: 'efectivo',
            estado: 'pendiente'
        });
        
        const pedidoId = resultadoPedido.id || resultadoPedido.insertId;
        
        // Crear detalle de pedido
        const prod = productosData.find(p => p.id == producto);
        if (prod) {
            await api.detallePedido.create({
                id_pedido: pedidoId,
                id_producto: parseInt(producto),
                precio: prod.precio,
                cantidad: 1
            });
        }
        
        mostrarAlerta('Pedido creado exitosamente', 'success');
        document.getElementById('messageType').value = '';
        document.getElementById('recipient').value = '';
        document.getElementById('subject').value = '';
        document.getElementById('body').value = '';
        
        await cargarDatos();
    } catch (error) {
        manejarErrorAPI(error);
    } finally {
        mostrarLoader(false);
    }
}

// ===== CRUD PRODUCTOS =====
async function crearProducto(nombre, descripcion, precio, stock, imagen = '') {
    mostrarLoader(true);
    try {
        await api.productos.create({
            nombre,
            descripcion: descripcion || '',
            precio: parseFloat(precio),
            stock: parseInt(stock),
            imagen: imagen || ''
        });
        mostrarAlerta('Producto creado', 'success');
        await cargarDatos();
    } catch (error) {
        manejarErrorAPI(error);
    } finally {
        mostrarLoader(false);
    }
}

async function actualizarProducto(id, nombre, descripcion, precio, stock, imagen = '') {
    mostrarLoader(true);
    try {
        await api.productos.update(id, {
            nombre,
            descripcion: descripcion || '',
            precio: parseFloat(precio),
            stock: parseInt(stock),
            imagen: imagen || ''
        });
        mostrarAlerta('Producto actualizado', 'success');
        await cargarDatos();
    } catch (error) {
        manejarErrorAPI(error);
    } finally {
        mostrarLoader(false);
    }
}

async function eliminarProducto(id) {
    if (!await confirmarAccion('¿Eliminar este producto?')) return;
    
    mostrarLoader(true);
    try {
        await api.productos.delete(id);
        mostrarAlerta('Producto eliminado', 'success');
        await cargarDatos();
    } catch (error) {
        manejarErrorAPI(error);
    } finally {
        mostrarLoader(false);
    }
}

// ===== CRUD CLIENTES =====
async function crearCliente(nombre, apellido, email, celular, direccion, direccion2 = '', descripcion = '') {
    mostrarLoader(true);
    try {
        await api.clientes.create({
            nombre,
            apellido,
            email,
            celular,
            direccion,
            direccion2: direccion2 || '',
            descripcion: descripcion || ''
        });
        mostrarAlerta('Cliente creado', 'success');
        await cargarDatos();
    } catch (error) {
        manejarErrorAPI(error);
    } finally {
        mostrarLoader(false);
    }
}

async function actualizarCliente(id, nombre, apellido, email, celular, direccion, direccion2 = '', descripcion = '') {
    mostrarLoader(true);
    try {
        await api.clientes.update(id, {
            nombre,
            apellido,
            email,
            celular,
            direccion,
            direccion2: direccion2 || '',
            descripcion: descripcion || ''
        });
        mostrarAlerta('Cliente actualizado', 'success');
        await cargarDatos();
    } catch (error) {
        manejarErrorAPI(error);
    } finally {
        mostrarLoader(false);
    }
}

async function eliminarCliente(id) {
    if (!await confirmarAccion('¿Eliminar este cliente?')) return;
    
    mostrarLoader(true);
    try {
        await api.clientes.delete(id);
        mostrarAlerta('Cliente eliminado', 'success');
        await cargarDatos();
    } catch (error) {
        manejarErrorAPI(error);
    } finally {
        mostrarLoader(false);
    }
}

// ===== CRUD PEDIDOS =====
async function crearPedido(id_cliente, metodo_pago, descuento = 0, aumento = 0) {
    mostrarLoader(true);
    try {
        const resultado = await api.pedidos.create({
            id_cliente,
            metodo_pago,
            descuento: parseFloat(descuento) || 0,
            aumento: parseFloat(aumento) || 0,
            estado: 'pendiente'
        });
        mostrarAlerta('Pedido creado', 'success');
        await cargarDatos();
        return resultado;
    } catch (error) {
        manejarErrorAPI(error);
    } finally {
        mostrarLoader(false);
    }
}

async function actualizarEstadoPedido(id, estado) {
    mostrarLoader(true);
    try {
        await api.pedidos.updateEstado(id, estado);
        mostrarAlerta('Estado actualizado', 'success');
        await cargarDatos();
    } catch (error) {
        manejarErrorAPI(error);
    } finally {
        mostrarLoader(false);
    }
}

async function eliminarPedido(id) {
    if (!await confirmarAccion('¿Eliminar este pedido?')) return;
    
    mostrarLoader(true);
    try {
        await api.pedidos.delete(id);
        mostrarAlerta('Pedido eliminado', 'success');
        await cargarDatos();
    } catch (error) {
        manejarErrorAPI(error);
    } finally {
        mostrarLoader(false);
    }
}

// ===== CRUD DETALLES DE PEDIDO =====
async function crearDetallePedido(id_pedido, id_producto, precio, cantidad) {
    mostrarLoader(true);
    try {
        const resultado = await api.detallePedido.create({
            id_pedido,
            id_producto,
            precio: parseFloat(precio),
            cantidad: parseInt(cantidad)
        });
        mostrarAlerta('Detalle agregado', 'success');
        return resultado;
    } catch (error) {
        manejarErrorAPI(error);
    } finally {
        mostrarLoader(false);
    }
}

async function eliminarDetallePedido(id) {
    if (!await confirmarAccion('¿Eliminar este detalle?')) return;
    
    mostrarLoader(true);
    try {
        await api.detallePedido.delete(id);
        mostrarAlerta('Detalle eliminado', 'success');
        await cargarDatos();
    } catch (error) {
        manejarErrorAPI(error);
    } finally {
        mostrarLoader(false);
    }
}

// ===== CRUD USUARIOS =====
async function crearUsuario(usuario, contrasena, rol) {
    mostrarLoader(true);
    try {
        await api.usuarios.create({
            usuario,
            contrasena,
            rol
        });
        mostrarAlerta('Usuario creado', 'success');
        await cargarDatos();
    } catch (error) {
        manejarErrorAPI(error);
    } finally {
        mostrarLoader(false);
    }
}

async function actualizarUsuario(id, usuario, contrasena, rol) {
    mostrarLoader(true);
    try {
        await api.usuarios.update(id, {
            usuario,
            contrasena,
            rol
        });
        mostrarAlerta('Usuario actualizado', 'success');
        await cargarDatos();
    } catch (error) {
        manejarErrorAPI(error);
    } finally {
        mostrarLoader(false);
    }
}

async function eliminarUsuario(id) {
    if (!await confirmarAccion('¿Eliminar este usuario?')) return;
    
    mostrarLoader(true);
    try {
        await api.usuarios.delete(id);
        mostrarAlerta('Usuario eliminado', 'success');
        await cargarDatos();
    } catch (error) {
        manejarErrorAPI(error);
    } finally {
        mostrarLoader(false);
    }
}

// ===== FUNCIONES DE CONFIGURACIÓN =====
async function guardarConfiguracion() {
    const nombre = document.getElementById('contactName').value;
    const email = document.getElementById('contactEmail').value;
    const telefono = document.getElementById('contactPhone').value;
    
    if (!nombre || !email || !telefono) {
        mostrarAlerta('Completa todos los campos', 'error');
        return;
    }
    
    mostrarAlerta('Configuración guardada localmente', 'success');
    localStorage.setItem('contactConfig', JSON.stringify({
        nombre,
        email,
        telefono
    }));
}
