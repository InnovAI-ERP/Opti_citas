// ========================================
// OPTI - Frontend Application
// Sistema de Gestión para Ópticas
// ========================================

// Estado global de la aplicación
const AppState = {
    user: null,
    token: null,
    currentView: 'login',
    pacientes: [],
    consultas: [],
    citas: [],
    productos: [],
    facturas: []
};

// Configuración de Axios
axios.defaults.baseURL = '/api';
axios.interceptors.request.use(config => {
    if (AppState.token) {
        config.headers.Authorization = `Bearer ${AppState.token}`;
    }
    return config;
});

// ========================================
// UTILIDADES
// ========================================

function showLoading() {
    const app = document.getElementById('app');
    app.innerHTML = `
        <div class="flex items-center justify-center min-h-screen">
            <div class="text-center">
                <i class="fas fa-spinner fa-spin text-6xl text-primary mb-4"></i>
                <p class="text-gray-600">Cargando...</p>
            </div>
        </div>
    `;
}

function showError(message) {
    alert('Error: ' + message);
}

function showSuccess(message) {
    alert('Éxito: ' + message);
}

function formatDate(dateString) {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleDateString('es-DO');
}

function formatDateTime(dateString) {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleString('es-DO');
}

function formatCurrency(amount) {
    return new Intl.NumberFormat('es-DO', {
        style: 'currency',
        currency: 'DOP'
    }).format(amount || 0);
}

// ========================================
// NAVEGACIÓN
// ========================================

function navigateTo(view, data = {}) {
    AppState.currentView = view;
    
    switch(view) {
        case 'login':
            renderLogin();
            break;
        case 'dashboard':
            renderDashboard();
            break;
        case 'pacientes':
            renderPacientes();
            break;
        case 'paciente-detalle':
            renderPacienteDetalle(data.id);
            break;
        case 'nueva-consulta':
            renderNuevaConsulta(data.pacienteId);
            break;
        case 'agenda':
            renderAgenda();
            break;
        case 'inventario':
            renderInventario();
            break;
        case 'facturacion':
            renderFacturacion();
            break;
        default:
            renderDashboard();
    }
}

// ========================================
// VISTA: LOGIN
// ========================================

function renderLogin() {
    const app = document.getElementById('app');
    app.innerHTML = `
        <div class="min-h-screen flex items-center justify-center gradient-bg">
            <div class="bg-white rounded-2xl shadow-2xl p-8 w-full max-w-md">
                <div class="text-center mb-8">
                    <div class="inline-block bg-white rounded-full p-4 shadow-lg mb-4">
                        <i class="fas fa-eye text-6xl text-primary"></i>
                    </div>
                    <h1 class="text-4xl font-bold text-gray-800 mb-2">Opti</h1>
                    <p class="text-gray-600">Sistema de Gestión para Ópticas</p>
                </div>
                
                <form onsubmit="handleLogin(event)" class="space-y-6">
                    <div>
                        <label class="block text-sm font-medium text-gray-700 mb-2">
                            <i class="fas fa-user mr-2"></i>Usuario
                        </label>
                        <input 
                            type="text" 
                            id="username" 
                            class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                            placeholder="Ingrese su usuario"
                            value="admin"
                            required
                        >
                    </div>
                    
                    <div>
                        <label class="block text-sm font-medium text-gray-700 mb-2">
                            <i class="fas fa-lock mr-2"></i>Contraseña
                        </label>
                        <input 
                            type="password" 
                            id="password" 
                            class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                            placeholder="Ingrese su contraseña"
                            value="admin123"
                            required
                        >
                    </div>
                    
                    <button 
                        type="submit" 
                        class="w-full bg-primary hover:bg-secondary text-white font-bold py-3 rounded-lg transition-colors"
                    >
                        <i class="fas fa-sign-in-alt mr-2"></i>Iniciar Sesión
                    </button>
                </form>
                
                <div class="mt-6 text-center text-sm text-gray-600">
                    <p>Usuario por defecto: <strong>admin</strong></p>
                    <p>Contraseña: <strong>admin123</strong></p>
                </div>
            </div>
        </div>
    `;
}

async function handleLogin(event) {
    event.preventDefault();
    
    const username = document.getElementById('username').value;
    const password = document.getElementById('password').value;
    
    try {
        const response = await axios.post('/auth/login', { username, password });
        
        AppState.token = response.data.token;
        AppState.user = response.data.user;
        
        localStorage.setItem('opti_token', AppState.token);
        localStorage.setItem('opti_user', JSON.stringify(AppState.user));
        
        navigateTo('dashboard');
    } catch (error) {
        showError(error.response?.data?.error || 'Error al iniciar sesión');
    }
}

function handleLogout() {
    AppState.token = null;
    AppState.user = null;
    localStorage.removeItem('opti_token');
    localStorage.removeItem('opti_user');
    navigateTo('login');
}

// ========================================
// COMPONENTES COMUNES
// ========================================

function renderHeader() {
    return `
        <header class="bg-white shadow-md">
            <div class="container mx-auto px-4 py-4">
                <div class="flex items-center justify-between">
                    <div class="flex items-center space-x-4">
                        <div class="bg-primary text-white rounded-full p-3">
                            <i class="fas fa-eye text-2xl"></i>
                        </div>
                        <div>
                            <h1 class="text-2xl font-bold text-gray-800">Opti</h1>
                            <p class="text-sm text-gray-600">Sistema de Gestión Óptica</p>
                        </div>
                    </div>
                    
                    <div class="flex items-center space-x-4">
                        <div class="text-right">
                            <p class="text-sm font-medium text-gray-800">${AppState.user?.nombre_completo || ''}</p>
                            <p class="text-xs text-gray-600 capitalize">${AppState.user?.rol || ''}</p>
                        </div>
                        <button 
                            onclick="handleLogout()"
                            class="bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded-lg transition-colors"
                        >
                            <i class="fas fa-sign-out-alt mr-2"></i>Salir
                        </button>
                    </div>
                </div>
            </div>
        </header>
    `;
}

function renderNavigation() {
    const navItems = [
        { view: 'dashboard', icon: 'fas fa-th-large', label: 'Dashboard' },
        { view: 'pacientes', icon: 'fas fa-users', label: 'Pacientes' },
        { view: 'agenda', icon: 'fas fa-calendar-alt', label: 'Agenda' },
        { view: 'inventario', icon: 'fas fa-boxes', label: 'Inventario' },
        { view: 'facturacion', icon: 'fas fa-file-invoice-dollar', label: 'Facturación' }
    ];
    
    return `
        <nav class="bg-white shadow-md mt-4">
            <div class="container mx-auto px-4">
                <div class="flex space-x-1">
                    ${navItems.map(item => `
                        <button
                            onclick="navigateTo('${item.view}')"
                            class="px-6 py-3 ${AppState.currentView === item.view ? 'bg-primary text-white' : 'text-gray-600 hover:bg-gray-100'} rounded-t-lg transition-colors"
                        >
                            <i class="${item.icon} mr-2"></i>${item.label}
                        </button>
                    `).join('')}
                </div>
            </div>
        </nav>
    `;
}

// ========================================
// VISTA: DASHBOARD
// ========================================

async function renderDashboard() {
    const app = document.getElementById('app');
    
    app.innerHTML = `
        ${renderHeader()}
        ${renderNavigation()}
        
        <div class="container mx-auto px-4 py-8">
            <h2 class="text-3xl font-bold text-gray-800 mb-8">
                <i class="fas fa-chart-line mr-2 text-primary"></i>Panel de Control
            </h2>
            
            <div id="stats-container" class="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
                <div class="text-center"><i class="fas fa-spinner fa-spin text-4xl text-primary"></i></div>
            </div>
            
            <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div class="bg-white rounded-lg shadow-md p-6">
                    <h3 class="text-xl font-bold text-gray-800 mb-4">
                        <i class="fas fa-calendar-check mr-2 text-primary"></i>Citas de Hoy
                    </h3>
                    <div id="citas-hoy" class="space-y-2">
                        <p class="text-gray-500">Cargando...</p>
                    </div>
                </div>
                
                <div class="bg-white rounded-lg shadow-md p-6">
                    <h3 class="text-xl font-bold text-gray-800 mb-4">
                        <i class="fas fa-file-medical mr-2 text-primary"></i>Consultas Recientes
                    </h3>
                    <div id="consultas-recientes" class="space-y-2">
                        <p class="text-gray-500">Cargando...</p>
                    </div>
                </div>
            </div>
        </div>
    `;
    
    await loadDashboardStats();
}

async function loadDashboardStats() {
    try {
        const response = await axios.get('/dashboard/stats');
        const stats = response.data;
        
        const statsContainer = document.getElementById('stats-container');
        statsContainer.innerHTML = `
            <div class="bg-white rounded-lg shadow-md p-6 card-hover">
                <div class="flex items-center justify-between">
                    <div>
                        <p class="text-gray-600 text-sm font-medium">Total Pacientes</p>
                        <p class="text-3xl font-bold text-primary">${stats.total_pacientes}</p>
                    </div>
                    <div class="bg-primary bg-opacity-10 rounded-full p-4">
                        <i class="fas fa-users text-3xl text-primary"></i>
                    </div>
                </div>
            </div>
            
            <div class="bg-white rounded-lg shadow-md p-6 card-hover">
                <div class="flex items-center justify-between">
                    <div>
                        <p class="text-gray-600 text-sm font-medium">Consultas Hoy</p>
                        <p class="text-3xl font-bold text-secondary">${stats.consultas_hoy}</p>
                    </div>
                    <div class="bg-secondary bg-opacity-10 rounded-full p-4">
                        <i class="fas fa-file-medical text-3xl text-secondary"></i>
                    </div>
                </div>
            </div>
            
            <div class="bg-white rounded-lg shadow-md p-6 card-hover">
                <div class="flex items-center justify-between">
                    <div>
                        <p class="text-gray-600 text-sm font-medium">Citas Hoy</p>
                        <p class="text-3xl font-bold text-accent">${stats.citas_hoy}</p>
                    </div>
                    <div class="bg-accent bg-opacity-10 rounded-full p-4">
                        <i class="fas fa-calendar-check text-3xl text-accent"></i>
                    </div>
                </div>
            </div>
            
            <div class="bg-white rounded-lg shadow-md p-6 card-hover">
                <div class="flex items-center justify-between">
                    <div>
                        <p class="text-gray-600 text-sm font-medium">Facturación (30d)</p>
                        <p class="text-2xl font-bold text-green-600">${formatCurrency(stats.facturacion_mes)}</p>
                    </div>
                    <div class="bg-green-100 rounded-full p-4">
                        <i class="fas fa-dollar-sign text-3xl text-green-600"></i>
                    </div>
                </div>
            </div>
        `;
        
        // Cargar citas de hoy
        const citasResponse = await axios.get('/citas', {
            params: { fecha: new Date().toISOString().split('T')[0] }
        });
        
        const citasHoy = document.getElementById('citas-hoy');
        if (citasResponse.data.citas.length === 0) {
            citasHoy.innerHTML = '<p class="text-gray-500">No hay citas programadas para hoy</p>';
        } else {
            citasHoy.innerHTML = citasResponse.data.citas.slice(0, 5).map(cita => `
                <div class="flex items-center justify-between py-2 border-b">
                    <div>
                        <p class="font-medium text-gray-800">${cita.paciente_nombre}</p>
                        <p class="text-sm text-gray-600">${new Date(cita.fecha_cita).toLocaleTimeString('es-DO', { hour: '2-digit', minute: '2-digit' })}</p>
                    </div>
                    <span class="px-3 py-1 text-xs rounded-full bg-${cita.estado === 'confirmada' ? 'green' : 'yellow'}-100 text-${cita.estado === 'confirmada' ? 'green' : 'yellow'}-800">
                        ${cita.estado}
                    </span>
                </div>
            `).join('');
        }
        
    } catch (error) {
        console.error('Error cargando estadísticas:', error);
    }
}

// ========================================
// VISTA: PACIENTES
// ========================================

async function renderPacientes() {
    const app = document.getElementById('app');
    
    app.innerHTML = `
        ${renderHeader()}
        ${renderNavigation()}
        
        <div class="container mx-auto px-4 py-8">
            <div class="flex items-center justify-between mb-8">
                <h2 class="text-3xl font-bold text-gray-800">
                    <i class="fas fa-users mr-2 text-primary"></i>Gestión de Pacientes
                </h2>
                <button 
                    onclick="showNuevoPacienteModal()"
                    class="bg-primary hover:bg-secondary text-white px-6 py-3 rounded-lg transition-colors"
                >
                    <i class="fas fa-plus mr-2"></i>Nuevo Paciente
                </button>
            </div>
            
            <div class="bg-white rounded-lg shadow-md p-6 mb-6">
                <div class="flex gap-4">
                    <input 
                        type="text" 
                        id="search-pacientes"
                        placeholder="Buscar por nombre, cédula o código..."
                        class="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                        onkeyup="searchPacientes()"
                    >
                    <button 
                        onclick="loadPacientes()"
                        class="bg-primary hover:bg-secondary text-white px-6 py-2 rounded-lg transition-colors"
                    >
                        <i class="fas fa-search mr-2"></i>Buscar
                    </button>
                </div>
            </div>
            
            <div id="pacientes-container" class="bg-white rounded-lg shadow-md overflow-hidden">
                <div class="p-8 text-center">
                    <i class="fas fa-spinner fa-spin text-4xl text-primary mb-4"></i>
                    <p class="text-gray-600">Cargando pacientes...</p>
                </div>
            </div>
        </div>
        
        <div id="modal-container"></div>
    `;
    
    await loadPacientes();
}

let searchTimeout;
function searchPacientes() {
    clearTimeout(searchTimeout);
    searchTimeout = setTimeout(() => {
        loadPacientes();
    }, 500);
}

async function loadPacientes() {
    const search = document.getElementById('search-pacientes')?.value || '';
    
    try {
        const response = await axios.get('/pacientes', {
            params: { search, limit: 50 }
        });
        
        AppState.pacientes = response.data.pacientes;
        
        const container = document.getElementById('pacientes-container');
        
        if (AppState.pacientes.length === 0) {
            container.innerHTML = `
                <div class="p-8 text-center">
                    <i class="fas fa-users text-6xl text-gray-300 mb-4"></i>
                    <p class="text-gray-600">No se encontraron pacientes</p>
                </div>
            `;
            return;
        }
        
        container.innerHTML = `
            <table class="w-full">
                <thead class="bg-gray-50">
                    <tr>
                        <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Código</th>
                        <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Nombre Completo</th>
                        <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Identificación</th>
                        <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Teléfono</th>
                        <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Consultas</th>
                        <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Acciones</th>
                    </tr>
                </thead>
                <tbody class="bg-white divide-y divide-gray-200">
                    ${AppState.pacientes.map(paciente => `
                        <tr class="hover:bg-gray-50">
                            <td class="px-6 py-4 whitespace-nowrap text-sm font-medium text-primary">${paciente.codigo_paciente}</td>
                            <td class="px-6 py-4 whitespace-nowrap">
                                <div class="text-sm font-medium text-gray-900">${paciente.nombre} ${paciente.apellido_paterno}</div>
                                <div class="text-sm text-gray-500">${paciente.email || ''}</div>
                            </td>
                            <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">${paciente.identificacion || 'N/A'}</td>
                            <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">${paciente.telefono_movil}</td>
                            <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">${paciente.total_consultas || 0}</td>
                            <td class="px-6 py-4 whitespace-nowrap text-sm">
                                <button 
                                    onclick="navigateTo('paciente-detalle', { id: ${paciente.id} })"
                                    class="text-primary hover:text-secondary mr-3"
                                    title="Ver detalles"
                                >
                                    <i class="fas fa-eye"></i>
                                </button>
                                <button 
                                    onclick="navigateTo('nueva-consulta', { pacienteId: ${paciente.id} })"
                                    class="text-green-600 hover:text-green-800"
                                    title="Nueva consulta"
                                >
                                    <i class="fas fa-plus-circle"></i>
                                </button>
                            </td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>
        `;
    } catch (error) {
        console.error('Error cargando pacientes:', error);
        showError('Error al cargar pacientes');
    }
}

function showNuevoPacienteModal() {
    const modal = document.getElementById('modal-container');
    modal.innerHTML = `
        <div class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50" onclick="closeModal(event)">
            <div class="bg-white rounded-lg shadow-xl w-full max-w-3xl max-h-[90vh] overflow-y-auto" onclick="event.stopPropagation()">
                <div class="sticky top-0 bg-primary text-white px-6 py-4 flex items-center justify-between">
                    <h3 class="text-xl font-bold">
                        <i class="fas fa-user-plus mr-2"></i>Nuevo Paciente
                    </h3>
                    <button onclick="closeModal()" class="text-white hover:text-gray-200">
                        <i class="fas fa-times text-2xl"></i>
                    </button>
                </div>
                
                <form onsubmit="handleNuevoPaciente(event)" class="p-6">
                    <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label class="block text-sm font-medium text-gray-700 mb-2">Nombre*</label>
                            <input type="text" name="nombre" required class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary">
                        </div>
                        <div>
                            <label class="block text-sm font-medium text-gray-700 mb-2">Apellido Paterno*</label>
                            <input type="text" name="apellido_paterno" required class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary">
                        </div>
                        <div>
                            <label class="block text-sm font-medium text-gray-700 mb-2">Apellido Materno</label>
                            <input type="text" name="apellido_materno" class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary">
                        </div>
                        <div>
                            <label class="block text-sm font-medium text-gray-700 mb-2">Fecha de Nacimiento*</label>
                            <input type="date" name="fecha_nacimiento" required class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary">
                        </div>
                        <div>
                            <label class="block text-sm font-medium text-gray-700 mb-2">Género*</label>
                            <select name="genero" required class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary">
                                <option value="">Seleccionar...</option>
                                <option value="M">Masculino</option>
                                <option value="F">Femenino</option>
                                <option value="Otro">Otro</option>
                            </select>
                        </div>
                        <div>
                            <label class="block text-sm font-medium text-gray-700 mb-2">Tipo de Identificación</label>
                            <select name="tipo_identificacion" class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary">
                                <option value="">Seleccionar...</option>
                                <option value="cedula">Cédula</option>
                                <option value="pasaporte">Pasaporte</option>
                                <option value="licencia">Licencia</option>
                            </select>
                        </div>
                        <div>
                            <label class="block text-sm font-medium text-gray-700 mb-2">Número de Identificación</label>
                            <input type="text" name="identificacion" class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary">
                        </div>
                        <div>
                            <label class="block text-sm font-medium text-gray-700 mb-2">Teléfono Móvil*</label>
                            <input type="tel" name="telefono_movil" required class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary">
                        </div>
                        <div>
                            <label class="block text-sm font-medium text-gray-700 mb-2">Email</label>
                            <input type="email" name="email" class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary">
                        </div>
                        <div class="md:col-span-2">
                            <label class="block text-sm font-medium text-gray-700 mb-2">Dirección</label>
                            <textarea name="direccion" rows="2" class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary"></textarea>
                        </div>
                        <div>
                            <label class="block text-sm font-medium text-gray-700 mb-2">Contacto de Emergencia</label>
                            <input type="text" name="contacto_emergencia_nombre" placeholder="Nombre" class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary">
                        </div>
                        <div>
                            <label class="block text-sm font-medium text-gray-700 mb-2">Teléfono de Emergencia</label>
                            <input type="tel" name="contacto_emergencia_telefono" placeholder="Teléfono" class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary">
                        </div>
                    </div>
                    
                    <div class="mt-6 flex justify-end space-x-3">
                        <button type="button" onclick="closeModal()" class="px-6 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50">
                            Cancelar
                        </button>
                        <button type="submit" class="px-6 py-2 bg-primary hover:bg-secondary text-white rounded-lg">
                            <i class="fas fa-save mr-2"></i>Guardar Paciente
                        </button>
                    </div>
                </form>
            </div>
        </div>
    `;
}

async function handleNuevoPaciente(event) {
    event.preventDefault();
    
    const formData = new FormData(event.target);
    const data = Object.fromEntries(formData);
    
    try {
        await axios.post('/pacientes', data);
        showSuccess('Paciente registrado exitosamente');
        closeModal();
        await loadPacientes();
    } catch (error) {
        showError(error.response?.data?.error || 'Error al registrar paciente');
    }
}

function closeModal(event) {
    if (!event || event.target === event.currentTarget) {
        document.getElementById('modal-container').innerHTML = '';
    }
}

// ========================================
// VISTA: DETALLE DE PACIENTE
// ========================================

async function renderPacienteDetalle(pacienteId) {
    const app = document.getElementById('app');
    
    app.innerHTML = `
        ${renderHeader()}
        ${renderNavigation()}
        
        <div class="container mx-auto px-4 py-8">
            <div class="mb-4">
                <button onclick="navigateTo('pacientes')" class="text-primary hover:text-secondary">
                    <i class="fas fa-arrow-left mr-2"></i>Volver a Pacientes
                </button>
            </div>
            
            <div id="paciente-detalle-container">
                <div class="text-center py-8">
                    <i class="fas fa-spinner fa-spin text-4xl text-primary mb-4"></i>
                    <p class="text-gray-600">Cargando información del paciente...</p>
                </div>
            </div>
        </div>
    `;
    
    try {
        const response = await axios.get(`/pacientes/${pacienteId}`);
        const paciente = response.data.paciente;
        
        const consultasResponse = await axios.get(`/pacientes/${pacienteId}/consultas`);
        const consultas = consultasResponse.data.consultas;
        
        const container = document.getElementById('paciente-detalle-container');
        container.innerHTML = `
            <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div class="lg:col-span-1">
                    <div class="bg-white rounded-lg shadow-md p-6">
                        <div class="text-center mb-6">
                            <div class="inline-block bg-primary bg-opacity-10 rounded-full p-6 mb-4">
                                <i class="fas fa-user text-6xl text-primary"></i>
                            </div>
                            <h3 class="text-2xl font-bold text-gray-800">${paciente.nombre} ${paciente.apellido_paterno}</h3>
                            <p class="text-gray-600">${paciente.codigo_paciente}</p>
                        </div>
                        
                        <div class="space-y-3">
                            <div class="flex items-start">
                                <i class="fas fa-id-card text-primary mr-3 mt-1"></i>
                                <div>
                                    <p class="text-sm text-gray-600">Identificación</p>
                                    <p class="font-medium">${paciente.identificacion || 'N/A'}</p>
                                </div>
                            </div>
                            <div class="flex items-start">
                                <i class="fas fa-birthday-cake text-primary mr-3 mt-1"></i>
                                <div>
                                    <p class="text-sm text-gray-600">Fecha de Nacimiento</p>
                                    <p class="font-medium">${formatDate(paciente.fecha_nacimiento)}</p>
                                </div>
                            </div>
                            <div class="flex items-start">
                                <i class="fas fa-phone text-primary mr-3 mt-1"></i>
                                <div>
                                    <p class="text-sm text-gray-600">Teléfono</p>
                                    <p class="font-medium">${paciente.telefono_movil}</p>
                                </div>
                            </div>
                            <div class="flex items-start">
                                <i class="fas fa-envelope text-primary mr-3 mt-1"></i>
                                <div>
                                    <p class="text-sm text-gray-600">Email</p>
                                    <p class="font-medium">${paciente.email || 'N/A'}</p>
                                </div>
                            </div>
                        </div>
                        
                        <button 
                            onclick="navigateTo('nueva-consulta', { pacienteId: ${paciente.id} })"
                            class="w-full mt-6 bg-primary hover:bg-secondary text-white py-3 rounded-lg transition-colors"
                        >
                            <i class="fas fa-plus-circle mr-2"></i>Nueva Consulta
                        </button>
                    </div>
                </div>
                
                <div class="lg:col-span-2">
                    <div class="bg-white rounded-lg shadow-md p-6">
                        <h3 class="text-xl font-bold text-gray-800 mb-4">
                            <i class="fas fa-file-medical mr-2 text-primary"></i>Historial de Consultas
                        </h3>
                        
                        ${consultas.length === 0 ? `
                            <div class="text-center py-8">
                                <i class="fas fa-file-medical text-6xl text-gray-300 mb-4"></i>
                                <p class="text-gray-600">No hay consultas registradas</p>
                            </div>
                        ` : `
                            <div class="space-y-4">
                                ${consultas.map(consulta => `
                                    <div class="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow">
                                        <div class="flex items-start justify-between mb-2">
                                            <div>
                                                <p class="font-medium text-gray-800">${formatDateTime(consulta.fecha_consulta)}</p>
                                                <p class="text-sm text-gray-600">Dr. ${consulta.medico_nombre}</p>
                                            </div>
                                            <span class="px-3 py-1 text-xs rounded-full bg-green-100 text-green-800">${consulta.tipo_consulta}</span>
                                        </div>
                                        <div class="mt-2">
                                            <p class="text-sm text-gray-700"><strong>Motivo:</strong> ${consulta.motivo_consulta}</p>
                                            ${consulta.notas ? `<p class="text-sm text-gray-600 mt-1">${consulta.notas}</p>` : ''}
                                        </div>
                                    </div>
                                `).join('')}
                            </div>
                        `}
                    </div>
                </div>
            </div>
        `;
    } catch (error) {
        console.error('Error cargando detalles del paciente:', error);
        showError('Error al cargar información del paciente');
    }
}

// ========================================
// VISTA: NUEVA CONSULTA
// ========================================

async function renderNuevaConsulta(pacienteId) {
    const app = document.getElementById('app');
    
    try {
        const pacienteResponse = await axios.get(`/pacientes/${pacienteId}`);
        const paciente = pacienteResponse.data.paciente;
        
        app.innerHTML = `
            ${renderHeader()}
            ${renderNavigation()}
            
            <div class="container mx-auto px-4 py-8">
                <div class="mb-4">
                    <button onclick="navigateTo('paciente-detalle', { id: ${pacienteId} })" class="text-primary hover:text-secondary">
                        <i class="fas fa-arrow-left mr-2"></i>Volver al Paciente
                    </button>
                </div>
                
                <div class="bg-white rounded-lg shadow-md p-6 mb-6">
                    <h2 class="text-2xl font-bold text-gray-800 mb-2">
                        <i class="fas fa-file-medical mr-2 text-primary"></i>Nueva Consulta
                    </h2>
                    <p class="text-gray-600">Paciente: <strong>${paciente.nombre} ${paciente.apellido_paterno}</strong> - ${paciente.codigo_paciente}</p>
                </div>
                
                <form onsubmit="handleNuevaConsulta(event, ${pacienteId})" class="space-y-6">
                    <div class="bg-white rounded-lg shadow-md p-6">
                        <h3 class="text-lg font-bold text-gray-800 mb-4">Información de la Consulta</h3>
                        
                        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <label class="block text-sm font-medium text-gray-700 mb-2">Tipo de Consulta*</label>
                                <select name="tipo_consulta" required class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary">
                                    <option value="primera_vez">Primera Vez</option>
                                    <option value="seguimiento" selected>Seguimiento</option>
                                    <option value="urgencia">Urgencia</option>
                                    <option value="control">Control</option>
                                </select>
                            </div>
                            <div>
                                <label class="block text-sm font-medium text-gray-700 mb-2">Motivo de Consulta*</label>
                                <input type="text" name="motivo_consulta" required placeholder="Ej: Revisión de rutina" class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary">
                            </div>
                            <div class="md:col-span-2">
                                <label class="block text-sm font-medium text-gray-700 mb-2">Síntomas Actuales</label>
                                <textarea name="sintomas_actuales" rows="3" placeholder="Describa los síntomas del paciente..." class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary"></textarea>
                            </div>
                            <div class="md:col-span-2">
                                <label class="block text-sm font-medium text-gray-700 mb-2">Notas</label>
                                <textarea name="notas" rows="3" placeholder="Observaciones adicionales..." class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary"></textarea>
                            </div>
                        </div>
                    </div>
                    
                    <div class="bg-white rounded-lg shadow-md p-6">
                        <h3 class="text-lg font-bold text-gray-800 mb-4">Examen Oftalmológico</h3>
                        
                        <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div>
                                <h4 class="font-medium text-gray-700 mb-3">Ojo Derecho (OD)</h4>
                                <div class="space-y-3">
                                    <div class="grid grid-cols-2 gap-2">
                                        <input type="text" name="av_od_lejana_sc" placeholder="AV Lejana S/C" class="px-3 py-2 border border-gray-300 rounded-lg">
                                        <input type="text" name="av_od_lejana_cc" placeholder="AV Lejana C/C" class="px-3 py-2 border border-gray-300 rounded-lg">
                                    </div>
                                    <div class="grid grid-cols-3 gap-2">
                                        <input type="number" name="ref_od_esfera" step="0.25" placeholder="Esfera" class="px-3 py-2 border border-gray-300 rounded-lg">
                                        <input type="number" name="ref_od_cilindro" step="0.25" placeholder="Cilindro" class="px-3 py-2 border border-gray-300 rounded-lg">
                                        <input type="number" name="ref_od_eje" min="0" max="180" placeholder="Eje" class="px-3 py-2 border border-gray-300 rounded-lg">
                                    </div>
                                </div>
                            </div>
                            
                            <div>
                                <h4 class="font-medium text-gray-700 mb-3">Ojo Izquierdo (OI)</h4>
                                <div class="space-y-3">
                                    <div class="grid grid-cols-2 gap-2">
                                        <input type="text" name="av_oi_lejana_sc" placeholder="AV Lejana S/C" class="px-3 py-2 border border-gray-300 rounded-lg">
                                        <input type="text" name="av_oi_lejana_cc" placeholder="AV Lejana C/C" class="px-3 py-2 border border-gray-300 rounded-lg">
                                    </div>
                                    <div class="grid grid-cols-3 gap-2">
                                        <input type="number" name="ref_oi_esfera" step="0.25" placeholder="Esfera" class="px-3 py-2 border border-gray-300 rounded-lg">
                                        <input type="number" name="ref_oi_cilindro" step="0.25" placeholder="Cilindro" class="px-3 py-2 border border-gray-300 rounded-lg">
                                        <input type="number" name="ref_oi_eje" min="0" max="180" placeholder="Eje" class="px-3 py-2 border border-gray-300 rounded-lg">
                                    </div>
                                </div>
                            </div>
                        </div>
                        
                        <div class="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4">
                            <div>
                                <label class="block text-sm font-medium text-gray-700 mb-2">PIO OD (mmHg)</label>
                                <input type="number" name="pio_od" step="0.1" placeholder="Ej: 14.5" class="w-full px-3 py-2 border border-gray-300 rounded-lg">
                            </div>
                            <div>
                                <label class="block text-sm font-medium text-gray-700 mb-2">PIO OI (mmHg)</label>
                                <input type="number" name="pio_oi" step="0.1" placeholder="Ej: 15.0" class="w-full px-3 py-2 border border-gray-300 rounded-lg">
                            </div>
                            <div>
                                <label class="block text-sm font-medium text-gray-700 mb-2">Método</label>
                                <input type="text" name="pio_metodo" placeholder="Ej: Aplanación" class="w-full px-3 py-2 border border-gray-300 rounded-lg">
                            </div>
                        </div>
                    </div>
                    
                    <div class="flex justify-end space-x-3">
                        <button type="button" onclick="navigateTo('paciente-detalle', { id: ${pacienteId} })" class="px-6 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50">
                            Cancelar
                        </button>
                        <button type="submit" class="px-6 py-2 bg-primary hover:bg-secondary text-white rounded-lg">
                            <i class="fas fa-save mr-2"></i>Guardar Consulta
                        </button>
                    </div>
                </form>
            </div>
        `;
    } catch (error) {
        showError('Error al cargar información del paciente');
    }
}

async function handleNuevaConsulta(event, pacienteId) {
    event.preventDefault();
    
    const formData = new FormData(event.target);
    const consultaData = Object.fromEntries(formData);
    consultaData.paciente_id = pacienteId;
    
    try {
        // Crear consulta
        const consultaResponse = await axios.post('/consultas', consultaData);
        const consultaId = consultaResponse.data.id;
        
        // Crear examen oftalmológico si hay datos
        const examenData = {
            consulta_id: consultaId,
            paciente_id: pacienteId,
            av_od_lejana_sc: consultaData.av_od_lejana_sc,
            av_od_lejana_cc: consultaData.av_od_lejana_cc,
            av_oi_lejana_sc: consultaData.av_oi_lejana_sc,
            av_oi_lejana_cc: consultaData.av_oi_lejana_cc,
            ref_od_esfera: consultaData.ref_od_esfera,
            ref_od_cilindro: consultaData.ref_od_cilindro,
            ref_od_eje: consultaData.ref_od_eje,
            ref_oi_esfera: consultaData.ref_oi_esfera,
            ref_oi_cilindro: consultaData.ref_oi_cilindro,
            ref_oi_eje: consultaData.ref_oi_eje,
            pio_od: consultaData.pio_od,
            pio_oi: consultaData.pio_oi,
            pio_metodo: consultaData.pio_metodo,
            tipo_refraccion: 'subjetiva'
        };
        
        await axios.post('/examenes', examenData);
        
        showSuccess('Consulta registrada exitosamente');
        navigateTo('paciente-detalle', { id: pacienteId });
    } catch (error) {
        showError(error.response?.data?.error || 'Error al registrar consulta');
    }
}

// ========================================
// VISTA: AGENDA
// ========================================

async function renderAgenda() {
    const app = document.getElementById('app');
    
    app.innerHTML = `
        ${renderHeader()}
        ${renderNavigation()}
        
        <div class="container mx-auto px-4 py-8">
            <h2 class="text-3xl font-bold text-gray-800 mb-8">
                <i class="fas fa-calendar-alt mr-2 text-primary"></i>Agenda de Citas
            </h2>
            
            <div class="bg-white rounded-lg shadow-md p-6">
                <p class="text-center text-gray-600 py-8">
                    <i class="fas fa-calendar-plus text-6xl text-gray-300 mb-4"></i><br>
                    Módulo de Agenda en desarrollo
                </p>
            </div>
        </div>
    `;
}

// ========================================
// VISTA: INVENTARIO
// ========================================

async function renderInventario() {
    const app = document.getElementById('app');
    
    app.innerHTML = `
        ${renderHeader()}
        ${renderNavigation()}
        
        <div class="container mx-auto px-4 py-8">
            <div class="flex items-center justify-between mb-8">
                <h2 class="text-3xl font-bold text-gray-800">
                    <i class="fas fa-boxes mr-2 text-primary"></i>Inventario
                </h2>
                <button 
                    onclick="showNuevoProductoModal()"
                    class="bg-primary hover:bg-secondary text-white px-6 py-3 rounded-lg transition-colors"
                >
                    <i class="fas fa-plus mr-2"></i>Nuevo Producto
                </button>
            </div>
            
            <div id="productos-container" class="bg-white rounded-lg shadow-md p-6">
                <div class="text-center py-8">
                    <i class="fas fa-spinner fa-spin text-4xl text-primary mb-4"></i>
                    <p class="text-gray-600">Cargando inventario...</p>
                </div>
            </div>
        </div>
        
        <div id="modal-container"></div>
    `;
    
    await loadProductos();
}

async function loadProductos() {
    try {
        const response = await axios.get('/productos');
        const productos = response.data.productos;
        
        const container = document.getElementById('productos-container');
        
        if (productos.length === 0) {
            container.innerHTML = `
                <div class="text-center py-8">
                    <i class="fas fa-boxes text-6xl text-gray-300 mb-4"></i>
                    <p class="text-gray-600">No hay productos registrados</p>
                </div>
            `;
            return;
        }
        
        container.innerHTML = `
            <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
                ${productos.map(producto => `
                    <div class="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow">
                        <div class="flex items-start justify-between mb-3">
                            <div>
                                <p class="font-medium text-gray-800">${producto.nombre}</p>
                                <p class="text-sm text-gray-600">${producto.codigo}</p>
                            </div>
                            <span class="px-2 py-1 text-xs rounded ${producto.stock_actual <= producto.stock_minimo ? 'bg-red-100 text-red-800' : 'bg-green-100 text-green-800'}">
                                Stock: ${producto.stock_actual}
                            </span>
                        </div>
                        <div class="text-sm text-gray-600 space-y-1">
                            ${producto.marca ? `<p><i class="fas fa-tag mr-1"></i>${producto.marca}</p>` : ''}
                            <p class="text-lg font-bold text-primary">${formatCurrency(producto.precio_venta)}</p>
                        </div>
                    </div>
                `).join('')}
            </div>
        `;
    } catch (error) {
        console.error('Error cargando productos:', error);
    }
}

function showNuevoProductoModal() {
    const modal = document.getElementById('modal-container');
    modal.innerHTML = `
        <div class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50" onclick="closeModal(event)">
            <div class="bg-white rounded-lg shadow-xl w-full max-w-2xl" onclick="event.stopPropagation()">
                <div class="bg-primary text-white px-6 py-4 flex items-center justify-between rounded-t-lg">
                    <h3 class="text-xl font-bold">
                        <i class="fas fa-box mr-2"></i>Nuevo Producto
                    </h3>
                    <button onclick="closeModal()" class="text-white hover:text-gray-200">
                        <i class="fas fa-times text-2xl"></i>
                    </button>
                </div>
                
                <form onsubmit="handleNuevoProducto(event)" class="p-6">
                    <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label class="block text-sm font-medium text-gray-700 mb-2">Nombre*</label>
                            <input type="text" name="nombre" required class="w-full px-3 py-2 border border-gray-300 rounded-lg">
                        </div>
                        <div>
                            <label class="block text-sm font-medium text-gray-700 mb-2">Tipo*</label>
                            <select name="tipo_producto" required class="w-full px-3 py-2 border border-gray-300 rounded-lg">
                                <option value="montura">Montura</option>
                                <option value="lente_oftalmico">Lente Oftálmico</option>
                                <option value="lente_contacto">Lente de Contacto</option>
                                <option value="accesorio">Accesorio</option>
                            </select>
                        </div>
                        <div>
                            <label class="block text-sm font-medium text-gray-700 mb-2">Marca</label>
                            <input type="text" name="marca" class="w-full px-3 py-2 border border-gray-300 rounded-lg">
                        </div>
                        <div>
                            <label class="block text-sm font-medium text-gray-700 mb-2">Precio de Venta*</label>
                            <input type="number" name="precio_venta" step="0.01" required class="w-full px-3 py-2 border border-gray-300 rounded-lg">
                        </div>
                        <div>
                            <label class="block text-sm font-medium text-gray-700 mb-2">Stock Actual</label>
                            <input type="number" name="stock_actual" value="0" class="w-full px-3 py-2 border border-gray-300 rounded-lg">
                        </div>
                        <div>
                            <label class="block text-sm font-medium text-gray-700 mb-2">Stock Mínimo</label>
                            <input type="number" name="stock_minimo" value="5" class="w-full px-3 py-2 border border-gray-300 rounded-lg">
                        </div>
                    </div>
                    
                    <div class="mt-6 flex justify-end space-x-3">
                        <button type="button" onclick="closeModal()" class="px-6 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50">
                            Cancelar
                        </button>
                        <button type="submit" class="px-6 py-2 bg-primary hover:bg-secondary text-white rounded-lg">
                            <i class="fas fa-save mr-2"></i>Guardar
                        </button>
                    </div>
                </form>
            </div>
        </div>
    `;
}

async function handleNuevoProducto(event) {
    event.preventDefault();
    
    const formData = new FormData(event.target);
    const data = Object.fromEntries(formData);
    
    try {
        await axios.post('/productos', data);
        showSuccess('Producto registrado exitosamente');
        closeModal();
        await loadProductos();
    } catch (error) {
        showError(error.response?.data?.error || 'Error al registrar producto');
    }
}

// ========================================
// VISTA: FACTURACIÓN
// ========================================

async function renderFacturacion() {
    const app = document.getElementById('app');
    
    app.innerHTML = `
        ${renderHeader()}
        ${renderNavigation()}
        
        <div class="container mx-auto px-4 py-8">
            <h2 class="text-3xl font-bold text-gray-800 mb-8">
                <i class="fas fa-file-invoice-dollar mr-2 text-primary"></i>Facturación
            </h2>
            
            <div class="bg-white rounded-lg shadow-md p-6">
                <p class="text-center text-gray-600 py-8">
                    <i class="fas fa-receipt text-6xl text-gray-300 mb-4"></i><br>
                    Módulo de Facturación en desarrollo
                </p>
            </div>
        </div>
    `;
}

// ========================================
// INICIALIZACIÓN
// ========================================

function init() {
    // Verificar si hay sesión guardada
    const savedToken = localStorage.getItem('opti_token');
    const savedUser = localStorage.getItem('opti_user');
    
    if (savedToken && savedUser) {
        AppState.token = savedToken;
        AppState.user = JSON.parse(savedUser);
        navigateTo('dashboard');
    } else {
        navigateTo('login');
    }
}

// Iniciar la aplicación cuando el DOM esté listo
document.addEventListener('DOMContentLoaded', init);
