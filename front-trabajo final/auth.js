// ===== AUTENTICACIÓN EN LOCAL STORAGE =====
const SESSION_TOKEN_KEY = 'token';
const SESSION_USER_KEY = 'usuario';
const USERS_STORAGE_KEY = 'sufragio_connect_usuarios';

function obtenerUsuariosRegistrados() {
    const usuariosJson = localStorage.getItem(USERS_STORAGE_KEY);
    return usuariosJson ? JSON.parse(usuariosJson) : [];
}

function guardarUsuariosRegistrados(usuarios) {
    localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(usuarios));
}

function generarIdUsuario() {
    return Date.now() + Math.floor(Math.random() * 1000);
}

function buscarUsuarioPorEmail(email) {
    const usuarios = obtenerUsuariosRegistrados();
    return usuarios.find(u => u.email.toLowerCase() === email.toLowerCase());
}

function verificarAutenticacion() {
    const token = localStorage.getItem(SESSION_TOKEN_KEY);
    const usuario = localStorage.getItem(SESSION_USER_KEY);

    if (!token || !usuario) {
        if (!window.location.pathname.includes('login') && !window.location.pathname.includes('registro')) {
            window.location.href = 'login.html';
        }
        return { token: null, usuario: null };
    }

    return { token, usuario: JSON.parse(usuario) };
}

function cerrarSesion() {
    localStorage.removeItem(SESSION_TOKEN_KEY);
    localStorage.removeItem(SESSION_USER_KEY);
    localStorage.removeItem('rememberMe');
    window.location.href = 'login.html';
}

function obtenerPaginaPorRol(rol) {
    switch ((rol || '').toLowerCase()) {
        case 'director':
            return 'director.html';
        case 'acudiente':
            return 'acudiente.html';
        case 'padre':
            return 'padre.html';
        case 'admin':
        case 'vendedor':
        default:
            return 'index.html';
    }
}

async function handleLogin(e) {
    e.preventDefault();

    const usuarioEmail = document.getElementById('email').value.trim();
    const contrasena = document.getElementById('password').value;
    const rememberMe = document.getElementById('rememberMe').checked;

    if (!usuarioEmail || !contrasena) {
        mostrarAlerta('Por favor completa todos los campos', 'error');
        return;
    }

    const usuario = buscarUsuarioPorEmail(usuarioEmail);
    if (!usuario || usuario.contrasena !== contrasena) {
        mostrarAlerta('Usuario o contraseña incorrectos', 'error');
        return;
    }

    const token = 'token_' + usuario.id + '_' + Date.now();
    localStorage.setItem(SESSION_TOKEN_KEY, token);
    localStorage.setItem(SESSION_USER_KEY, JSON.stringify({
        id: usuario.id,
        nombre: usuario.nombreCompleto || usuario.email,
        usuario: usuario.email,
        telefono: usuario.telefono,
        rol: usuario.rol || 'padre'
    }));

    if (rememberMe) {
        localStorage.setItem('rememberMe', 'true');
    } else {
        localStorage.removeItem('rememberMe');
    }

    mostrarAlerta('¡Bienvenido! Redirigiendo...', 'success');
    setTimeout(() => {
        window.location.href = obtenerPaginaPorRol(usuario.rol);
    }, 1200);
}

async function handleRegistro(e) {
    e.preventDefault();

    const nombreCompleto = document.getElementById('nombreCompleto').value.trim();
    const email = document.getElementById('registroEmail').value.trim();
    const telefono = document.getElementById('telefono').value.trim();
    const rol = document.getElementById('rolUsuario').value;
    const contrasena = document.getElementById('registroPassword').value;
    const confirmarPassword = document.getElementById('confirmarPassword').value;
    const terminos = document.getElementById('terminos').checked;

    if (!nombreCompleto || !email || !telefono || !rol || !contrasena || !confirmarPassword) {
        mostrarAlerta('Por favor completa todos los campos', 'error');
        return;
    }

    if (!validarEmail(email)) {
        mostrarAlerta('Ingresa un correo válido', 'error');
        return;
    }

    if (!validarTelefono(telefono)) {
        mostrarAlerta('Ingresa un teléfono válido', 'error');
        return;
    }

    if (contrasena.length < 8) {
        mostrarAlerta('La contraseña debe tener al menos 8 caracteres', 'error');
        return;
    }

    if (contrasena !== confirmarPassword) {
        mostrarAlerta('Las contraseñas no coinciden', 'error');
        return;
    }

    if (!terminos) {
        mostrarAlerta('Debes aceptar los términos y condiciones', 'error');
        return;
    }

    if (buscarUsuarioPorEmail(email)) {
        mostrarAlerta('Este correo ya está registrado', 'error');
        return;
    }

    const usuarios = obtenerUsuariosRegistrados();
    const nuevoUsuario = {
        id: generarIdUsuario(),
        nombreCompleto,
        email,
        telefono,
        contrasena,
        rol
    };

    usuarios.push(nuevoUsuario);
    guardarUsuariosRegistrados(usuarios);

    const token = 'token_' + nuevoUsuario.id + '_' + Date.now();
    localStorage.setItem(SESSION_TOKEN_KEY, token);
    localStorage.setItem(SESSION_USER_KEY, JSON.stringify({
        id: nuevoUsuario.id,
        nombre: nuevoUsuario.nombreCompleto,
        usuario: nuevoUsuario.email,
        telefono: nuevoUsuario.telefono,
        rol: nuevoUsuario.rol
    }));

    mostrarAlerta('¡Cuenta creada exitosamente! Redirigiendo...', 'success');
    setTimeout(() => {
        window.location.href = obtenerPaginaPorRol(nuevoUsuario.rol);
    }, 1200);
}

// Agrega un usuario admin inicial si no existe ninguno registrado
(function inicializarUsuarios() {
    const usuarios = obtenerUsuariosRegistrados();
    if (usuarios.length === 0) {
        usuarios.push({
            id: generarIdUsuario(),
            nombreCompleto: 'Administrador',
            email: 'admin@colegio.edu',
            telefono: '+57 300 000 0000',
            contrasena: 'admin1234',
            rol: 'admin'
        });
        guardarUsuariosRegistrados(usuarios);
    }
})();

