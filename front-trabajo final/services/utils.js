/**
 * Utilidades del Frontend
 */

// Mostrar alertas con animación
function mostrarAlerta(mensaje, tipo = 'info') {
    const alertDiv = document.createElement('div');
    alertDiv.className = `alert alert-${tipo}`;
    alertDiv.textContent = mensaje;
    
    // Agregar estilos si no existen
    if (!document.getElementById('alertStyles')) {
        const style = document.createElement('style');
        style.id = 'alertStyles';
        style.textContent = `
            .alert {
                position: fixed;
                top: 20px;
                right: 20px;
                padding: 16px 24px;
                border-radius: 12px;
                z-index: 1000;
                animation: slideIn 0.3s ease-out;
                font-weight: 500;
                max-width: 400px;
            }
            
            .alert-success {
                background-color: #4caf50;
                color: white;
            }
            
            .alert-error {
                background-color: #f44336;
                color: white;
            }
            
            .alert-info {
                background-color: #2196f3;
                color: white;
            }
            
            .alert-warning {
                background-color: #ff9800;
                color: white;
            }
            
            @keyframes slideIn {
                from {
                    transform: translateX(400px);
                    opacity: 0;
                }
                to {
                    transform: translateX(0);
                    opacity: 1;
                }
            }
            
            @keyframes slideOut {
                from {
                    transform: translateX(0);
                    opacity: 1;
                }
                to {
                    transform: translateX(400px);
                    opacity: 0;
                }
            }
        `;
        document.head.appendChild(style);
    }
    
    document.body.insertBefore(alertDiv, document.body.firstChild);
    
    setTimeout(() => {
        alertDiv.style.animation = 'slideOut 0.3s ease-out';
        setTimeout(() => alertDiv.remove(), 300);
    }, 3000);
}

// Manejar errores de API
function manejarErrorAPI(error) {
    let mensaje = 'Error desconocido';
    
    if (error instanceof api.APIError) {
        mensaje = error.message || 'Error en la solicitud';
    } else if (error.message) {
        mensaje = error.message;
    }
    
    console.error('Error de API:', error);
    mostrarAlerta(mensaje, 'error');
}

// Formato de moneda
function formatoMoneda(valor) {
    return new Intl.NumberFormat('es-CO', {
        style: 'currency',
        currency: 'COP',
        minimumFractionDigits: 0
    }).format(valor);
}

// Formato de fecha
function formatoFecha(fecha) {
    return new Intl.DateTimeFormat('es-CO', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    }).format(new Date(fecha));
}

// Crear elemento de tabla
function crearFilaTabla(datos, acciones = {}) {
    const tr = document.createElement('tr');
    
    for (const valor of Object.values(datos)) {
        const td = document.createElement('td');
        td.textContent = valor;
        tr.appendChild(td);
    }
    
    if (Object.keys(acciones).length > 0) {
        const td = document.createElement('td');
        td.className = 'acciones-celda';
        
        for (const [tipo, callback] of Object.entries(acciones)) {
            const btn = document.createElement('button');
            btn.textContent = tipo;
            btn.className = `btn-accion btn-${tipo.toLowerCase()}`;
            btn.addEventListener('click', callback);
            td.appendChild(btn);
        }
        
        tr.appendChild(td);
    }
    
    return tr;
}

// Validar email
function validarEmail(email) {
    const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return regex.test(email);
}

// Validar teléfono
function validarTelefono(telefono) {
    const regex = /^[\d\s\-\+\(\)]{7,}$/;
    return regex.test(telefono);
}

// Limpiar formulario
function limpiarFormulario(formularioId) {
    const formulario = document.getElementById(formularioId);
    if (formulario) {
        formulario.reset();
    }
}

// Obtener datos de formulario como objeto
function obtenerDatosFormulario(formularioId) {
    const formulario = document.getElementById(formularioId);
    if (!formulario) return null;
    
    const formData = new FormData(formulario);
    const datos = {};
    
    for (const [clave, valor] of formData.entries()) {
        // Si la clave existe y es un array, agregar a ese array
        if (datos[clave]) {
            if (!Array.isArray(datos[clave])) {
                datos[clave] = [datos[clave]];
            }
            datos[clave].push(valor);
        } else {
            datos[clave] = valor;
        }
    }
    
    return datos;
}

// Mostrar/Ocultar loader
function mostrarLoader(mostrar = true) {
    let loader = document.getElementById('globalLoader');
    
    if (!loader) {
        loader = document.createElement('div');
        loader.id = 'globalLoader';
        loader.className = 'global-loader';
        loader.innerHTML = `
            <div class="spinner"></div>
            <p>Cargando...</p>
        `;
        document.body.appendChild(loader);
        
        // Agregar estilos
        const style = document.createElement('style');
        style.textContent = `
            .global-loader {
                position: fixed;
                top: 0;
                left: 0;
                right: 0;
                bottom: 0;
                background: rgba(0, 0, 0, 0.5);
                display: none;
                align-items: center;
                justify-content: center;
                flex-direction: column;
                z-index: 9999;
            }
            
            .global-loader.visible {
                display: flex;
            }
            
            .spinner {
                border: 4px solid rgba(255, 255, 255, 0.3);
                border-top: 4px solid white;
                border-radius: 50%;
                width: 50px;
                height: 50px;
                animation: spin 1s linear infinite;
                margin-bottom: 20px;
            }
            
            .global-loader p {
                color: white;
                margin: 0;
                font-weight: 600;
            }
            
            @keyframes spin {
                to { transform: rotate(360deg); }
            }
        `;
        document.head.appendChild(style);
    }
    
    if (mostrar) {
        loader.classList.add('visible');
    } else {
        loader.classList.remove('visible');
    }
}

// Confirmar acciones
function confirmarAccion(mensaje) {
    return new Promise((resolve) => {
        const resultado = confirm(mensaje);
        resolve(resultado);
    });
}
