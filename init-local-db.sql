-- Script combinado para inicializar la base de datos local

-- =====================================================
-- TABLAS PRINCIPALES
-- =====================================================

CREATE TABLE IF NOT EXISTS usuarios (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  username TEXT UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  nombre_completo TEXT NOT NULL,
  email TEXT UNIQUE NOT NULL,
  rol TEXT NOT NULL CHECK(rol IN ('administrador', 'medico', 'optometrista', 'recepcionista', 'vendedor')),
  activo INTEGER DEFAULT 1,
  foto_url TEXT,
  telefono TEXT,
  fecha_creacion DATETIME DEFAULT CURRENT_TIMESTAMP,
  fecha_modificacion DATETIME DEFAULT CURRENT_TIMESTAMP,
  ultimo_acceso DATETIME
);

CREATE TABLE IF NOT EXISTS pacientes (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  codigo_paciente TEXT UNIQUE NOT NULL,
  nombre TEXT NOT NULL,
  apellido_paterno TEXT NOT NULL,
  apellido_materno TEXT,
  fecha_nacimiento DATE NOT NULL,
  edad INTEGER,
  genero TEXT CHECK(genero IN ('M', 'F', 'Otro')),
  identificacion TEXT UNIQUE,
  tipo_identificacion TEXT CHECK(tipo_identificacion IN ('cedula', 'pasaporte', 'licencia')),
  telefono_movil TEXT NOT NULL,
  telefono_casa TEXT,
  telefono_trabajo TEXT,
  email TEXT,
  direccion TEXT,
  ciudad TEXT,
  estado TEXT,
  codigo_postal TEXT,
  pais TEXT DEFAULT 'República Dominicana',
  ocupacion TEXT,
  contacto_emergencia_nombre TEXT,
  contacto_emergencia_telefono TEXT,
  contacto_emergencia_relacion TEXT,
  foto_url TEXT,
  notas_generales TEXT,
  activo INTEGER DEFAULT 1,
  fecha_registro DATETIME DEFAULT CURRENT_TIMESTAMP,
  fecha_modificacion DATETIME DEFAULT CURRENT_TIMESTAMP,
  usuario_registro_id INTEGER,
  FOREIGN KEY (usuario_registro_id) REFERENCES usuarios(id)
);

CREATE TABLE IF NOT EXISTS consultas (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  paciente_id INTEGER NOT NULL,
  medico_id INTEGER NOT NULL,
  fecha_consulta DATETIME DEFAULT CURRENT_TIMESTAMP,
  tipo_consulta TEXT CHECK(tipo_consulta IN ('primera_vez', 'seguimiento', 'urgencia', 'control')),
  motivo_consulta TEXT NOT NULL,
  motivo_secundario TEXT,
  sintomas_actuales TEXT,
  duracion_sintomas TEXT,
  intensidad_sintomas TEXT,
  referido_por TEXT,
  notas TEXT,
  estado TEXT DEFAULT 'completada' CHECK(estado IN ('pendiente', 'en_curso', 'completada', 'cancelada')),
  FOREIGN KEY (paciente_id) REFERENCES pacientes(id),
  FOREIGN KEY (medico_id) REFERENCES usuarios(id)
);

CREATE TABLE IF NOT EXISTS examenes_oftalmologicos (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  consulta_id INTEGER NOT NULL,
  paciente_id INTEGER NOT NULL,
  fecha_examen DATETIME DEFAULT CURRENT_TIMESTAMP,
  av_od_lejana_sc TEXT,
  av_od_lejana_cc TEXT,
  av_od_cercana_sc TEXT,
  av_od_cercana_cc TEXT,
  av_od_estenopeico TEXT,
  av_oi_lejana_sc TEXT,
  av_oi_lejana_cc TEXT,
  av_oi_cercana_sc TEXT,
  av_oi_cercana_cc TEXT,
  av_oi_estenopeico TEXT,
  ref_od_esfera REAL,
  ref_od_cilindro REAL,
  ref_od_eje INTEGER,
  ref_od_adicion REAL,
  ref_od_dp REAL,
  ref_od_altura REAL,
  ref_oi_esfera REAL,
  ref_oi_cilindro REAL,
  ref_oi_eje INTEGER,
  ref_oi_adicion REAL,
  ref_oi_dp REAL,
  ref_oi_altura REAL,
  tipo_refraccion TEXT CHECK(tipo_refraccion IN ('objetiva', 'subjetiva', 'cicloplejica')),
  quera_od_k1 REAL,
  quera_od_k2 REAL,
  quera_od_eje_curvo INTEGER,
  quera_od_eje_plano INTEGER,
  quera_od_astigmatismo REAL,
  quera_oi_k1 REAL,
  quera_oi_k2 REAL,
  quera_oi_eje_curvo INTEGER,
  quera_oi_eje_plano INTEGER,
  quera_oi_astigmatismo REAL,
  pio_od REAL,
  pio_oi REAL,
  pio_metodo TEXT,
  pio_hora TEXT,
  notas TEXT,
  realizado_por_id INTEGER,
  FOREIGN KEY (consulta_id) REFERENCES consultas(id),
  FOREIGN KEY (paciente_id) REFERENCES pacientes(id),
  FOREIGN KEY (realizado_por_id) REFERENCES usuarios(id)
);

CREATE TABLE IF NOT EXISTS tipos_citas (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  nombre TEXT NOT NULL,
  duracion_minutos INTEGER NOT NULL DEFAULT 30,
  color_hex TEXT DEFAULT '#3B82F6',
  requiere_pago_adelantado INTEGER DEFAULT 0,
  precio_sugerido REAL,
  descripcion TEXT,
  activo INTEGER DEFAULT 1
);

CREATE TABLE IF NOT EXISTS citas (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  paciente_id INTEGER NOT NULL,
  medico_id INTEGER NOT NULL,
  tipo_cita_id INTEGER,
  fecha_cita DATETIME NOT NULL,
  duracion_minutos INTEGER DEFAULT 30,
  consultorio TEXT,
  estado TEXT DEFAULT 'confirmada' CHECK(estado IN ('pendiente', 'confirmada', 'en_curso', 'completada', 'cancelada', 'no_asistio')),
  motivo TEXT,
  notas TEXT,
  recordatorio_enviado INTEGER DEFAULT 0,
  fecha_recordatorio DATETIME,
  creado_por_id INTEGER,
  fecha_creacion DATETIME DEFAULT CURRENT_TIMESTAMP,
  fecha_modificacion DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (paciente_id) REFERENCES pacientes(id),
  FOREIGN KEY (medico_id) REFERENCES usuarios(id),
  FOREIGN KEY (tipo_cita_id) REFERENCES tipos_citas(id),
  FOREIGN KEY (creado_por_id) REFERENCES usuarios(id)
);

CREATE TABLE IF NOT EXISTS categorias_productos (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  nombre TEXT NOT NULL,
  descripcion TEXT,
  categoria_padre_id INTEGER,
  activo INTEGER DEFAULT 1,
  FOREIGN KEY (categoria_padre_id) REFERENCES categorias_productos(id)
);

CREATE TABLE IF NOT EXISTS proveedores (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  nombre TEXT NOT NULL,
  razon_social TEXT,
  rif_nit TEXT,
  telefono TEXT,
  email TEXT,
  direccion TEXT,
  contacto_nombre TEXT,
  contacto_telefono TEXT,
  dias_credito INTEGER DEFAULT 0,
  notas TEXT,
  activo INTEGER DEFAULT 1,
  fecha_registro DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS productos (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  codigo TEXT UNIQUE NOT NULL,
  codigo_barras TEXT,
  nombre TEXT NOT NULL,
  descripcion TEXT,
  categoria_id INTEGER,
  tipo_producto TEXT CHECK(tipo_producto IN ('montura', 'lente_oftalmico', 'lente_contacto', 'accesorio', 'medicamento', 'otro')),
  marca TEXT,
  modelo TEXT,
  color TEXT,
  material TEXT,
  genero TEXT CHECK(genero IN ('unisex', 'hombre', 'mujer', 'nino')),
  tipo_lente TEXT,
  material_lente TEXT,
  tratamientos TEXT,
  indice_refraccion TEXT,
  stock_actual INTEGER DEFAULT 0,
  stock_minimo INTEGER DEFAULT 0,
  stock_maximo INTEGER,
  ubicacion TEXT,
  precio_compra REAL,
  precio_venta REAL NOT NULL,
  precio_mayorista REAL,
  margen_ganancia REAL,
  iva_incluido INTEGER DEFAULT 1,
  proveedor_id INTEGER,
  activo INTEGER DEFAULT 1,
  fecha_registro DATETIME DEFAULT CURRENT_TIMESTAMP,
  fecha_modificacion DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (categoria_id) REFERENCES categorias_productos(id),
  FOREIGN KEY (proveedor_id) REFERENCES proveedores(id)
);

CREATE TABLE IF NOT EXISTS facturas (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  numero_factura TEXT UNIQUE NOT NULL,
  paciente_id INTEGER NOT NULL,
  fecha_factura DATETIME DEFAULT CURRENT_TIMESTAMP,
  fecha_vencimiento DATE,
  tipo_factura TEXT CHECK(tipo_factura IN ('venta', 'servicio', 'mixta')),
  subtotal REAL DEFAULT 0,
  descuento REAL DEFAULT 0,
  descuento_porcentaje REAL DEFAULT 0,
  impuestos REAL DEFAULT 0,
  total REAL NOT NULL,
  monto_pagado REAL DEFAULT 0,
  saldo_pendiente REAL DEFAULT 0,
  estado_pago TEXT DEFAULT 'pendiente' CHECK(estado_pago IN ('pendiente', 'parcial', 'pagada', 'anulada')),
  consulta_id INTEGER,
  prescripcion_id INTEGER,
  orden_trabajo_id INTEGER,
  notas TEXT,
  terminos TEXT,
  vendedor_id INTEGER NOT NULL,
  fecha_creacion DATETIME DEFAULT CURRENT_TIMESTAMP,
  fecha_anulacion DATETIME,
  motivo_anulacion TEXT,
  FOREIGN KEY (paciente_id) REFERENCES pacientes(id),
  FOREIGN KEY (consulta_id) REFERENCES consultas(id),
  FOREIGN KEY (vendedor_id) REFERENCES usuarios(id)
);

CREATE TABLE IF NOT EXISTS facturas_detalle (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  factura_id INTEGER NOT NULL,
  tipo_item TEXT CHECK(tipo_item IN ('producto', 'servicio')),
  producto_id INTEGER,
  descripcion TEXT NOT NULL,
  cantidad INTEGER NOT NULL DEFAULT 1,
  precio_unitario REAL NOT NULL,
  descuento REAL DEFAULT 0,
  subtotal REAL NOT NULL,
  impuestos REAL DEFAULT 0,
  total REAL NOT NULL,
  FOREIGN KEY (factura_id) REFERENCES facturas(id),
  FOREIGN KEY (producto_id) REFERENCES productos(id)
);

-- =====================================================
-- ÍNDICES
-- =====================================================

CREATE INDEX IF NOT EXISTS idx_pacientes_nombre ON pacientes(nombre, apellido_paterno);
CREATE INDEX IF NOT EXISTS idx_pacientes_identificacion ON pacientes(identificacion);
CREATE INDEX IF NOT EXISTS idx_consultas_paciente ON consultas(paciente_id);
CREATE INDEX IF NOT EXISTS idx_citas_fecha ON citas(fecha_cita);
CREATE INDEX IF NOT EXISTS idx_productos_codigo ON productos(codigo);
CREATE INDEX IF NOT EXISTS idx_facturas_paciente ON facturas(paciente_id);

-- =====================================================
-- DATOS INICIALES
-- =====================================================

-- Usuario administrador (password: admin123)
INSERT OR IGNORE INTO usuarios (username, password_hash, nombre_completo, email, rol, activo) 
VALUES ('admin', 'hashed_admin123', 'Administrador Sistema', 'admin@opti.com', 'administrador', 1);

-- Tipos de citas
INSERT OR IGNORE INTO tipos_citas (nombre, duracion_minutos, color_hex, descripcion) VALUES
('Consulta General', 30, '#3B82F6', 'Consulta oftalmológica general'),
('Primera Consulta', 45, '#10B981', 'Primera consulta completa'),
('Control/Seguimiento', 20, '#F59E0B', 'Consulta de control'),
('Examen de Refracción', 30, '#8B5CF6', 'Examen completo de refracción'),
('Urgencia', 15, '#DC2626', 'Consulta de urgencia');

-- Categorías de productos
INSERT OR IGNORE INTO categorias_productos (nombre, descripcion) VALUES
('Monturas', 'Monturas oftálmicas y de sol'),
('Lentes Oftálmicos', 'Lentes correctivos'),
('Lentes de Contacto', 'Lentes de contacto'),
('Accesorios', 'Accesorios ópticos');

-- Productos de ejemplo
INSERT OR IGNORE INTO productos (codigo, nombre, categoria_id, tipo_producto, marca, precio_venta, stock_actual) VALUES
('MONT-001', 'Montura Metálica Clásica', 1, 'montura', 'OptiVision', 50.00, 10),
('MONT-002', 'Montura Acetato Premium', 1, 'montura', 'LuxFrame', 75.00, 8),
('LENT-001', 'Lente Monofocal CR-39', 2, 'lente_oftalmico', 'Essilor', 30.00, 50),
('LC-001', 'Lentes de Contacto Mensuales', 3, 'lente_contacto', 'Acuvue', 25.00, 30),
('ACC-001', 'Estuche Rígido', 4, 'accesorio', 'Generic', 5.00, 100);
