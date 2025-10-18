-- =====================================================
-- OPTI - Sistema de Gestión para Ópticas
-- Migración Inicial: Estructura Base
-- =====================================================

-- ========================================
-- MÓDULO DE USUARIOS Y AUTENTICACIÓN
-- ========================================

-- Tabla de usuarios del sistema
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

-- Tabla de auditoría de acciones
CREATE TABLE IF NOT EXISTS auditoria (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  usuario_id INTEGER NOT NULL,
  accion TEXT NOT NULL,
  modulo TEXT NOT NULL,
  detalle TEXT,
  ip_address TEXT,
  fecha DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (usuario_id) REFERENCES usuarios(id)
);

-- ========================================
-- MÓDULO DE PACIENTES
-- ========================================

-- Tabla principal de pacientes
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
  
  -- Contacto
  telefono_movil TEXT NOT NULL,
  telefono_casa TEXT,
  telefono_trabajo TEXT,
  email TEXT,
  direccion TEXT,
  ciudad TEXT,
  estado TEXT,
  codigo_postal TEXT,
  pais TEXT DEFAULT 'República Dominicana',
  
  -- Información adicional
  ocupacion TEXT,
  contacto_emergencia_nombre TEXT,
  contacto_emergencia_telefono TEXT,
  contacto_emergencia_relacion TEXT,
  
  -- Metadata
  foto_url TEXT,
  notas_generales TEXT,
  activo INTEGER DEFAULT 1,
  fecha_registro DATETIME DEFAULT CURRENT_TIMESTAMP,
  fecha_modificacion DATETIME DEFAULT CURRENT_TIMESTAMP,
  usuario_registro_id INTEGER,
  
  FOREIGN KEY (usuario_registro_id) REFERENCES usuarios(id)
);

-- ========================================
-- MÓDULO DE HISTORIA CLÍNICA
-- ========================================

-- Tabla de consultas médicas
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

-- Tabla de antecedentes médicos generales
CREATE TABLE IF NOT EXISTS antecedentes_generales (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  paciente_id INTEGER NOT NULL UNIQUE,
  
  -- Antecedentes patológicos personales
  diabetes INTEGER DEFAULT 0,
  hipertension INTEGER DEFAULT 0,
  cardiopatias INTEGER DEFAULT 0,
  asma INTEGER DEFAULT 0,
  enfermedades_neurologicas INTEGER DEFAULT 0,
  enfermedades_psiquiatricas INTEGER DEFAULT 0,
  enfermedades_tiroideas INTEGER DEFAULT 0,
  enfermedades_renales INTEGER DEFAULT 0,
  enfermedades_autoinmunes INTEGER DEFAULT 0,
  vih INTEGER DEFAULT 0,
  toxoplasmosis INTEGER DEFAULT 0,
  
  -- Antecedentes familiares
  fam_diabetes INTEGER DEFAULT 0,
  fam_hipertension INTEGER DEFAULT 0,
  fam_cardiopatias INTEGER DEFAULT 0,
  fam_cancer INTEGER DEFAULT 0,
  fam_enfermedades_neurologicas INTEGER DEFAULT 0,
  
  otros_antecedentes TEXT,
  notas TEXT,
  fecha_creacion DATETIME DEFAULT CURRENT_TIMESTAMP,
  fecha_modificacion DATETIME DEFAULT CURRENT_TIMESTAMP,
  
  FOREIGN KEY (paciente_id) REFERENCES pacientes(id)
);

-- Tabla de antecedentes oftalmológicos
CREATE TABLE IF NOT EXISTS antecedentes_oftalmologicos (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  paciente_id INTEGER NOT NULL UNIQUE,
  
  -- Antecedentes personales oftalmológicos
  glaucoma INTEGER DEFAULT 0,
  glaucoma_tipo TEXT,
  cataratas INTEGER DEFAULT 0,
  cataratas_tipo TEXT,
  enfermedad_uveal INTEGER DEFAULT 0,
  desprendimiento_retina INTEGER DEFAULT 0,
  retinopatia_prematuridad INTEGER DEFAULT 0,
  estrabismo INTEGER DEFAULT 0,
  estrabismo_tipo TEXT,
  ametropias_previas INTEGER DEFAULT 0,
  traumatismos_oculares INTEGER DEFAULT 0,
  traumatismos_detalle TEXT,
  
  -- Cirugías previas
  cirugias_oculares INTEGER DEFAULT 0,
  cirugias_detalle TEXT,
  
  -- Uso de correctivos
  usa_lentes INTEGER DEFAULT 0,
  tipo_lentes TEXT CHECK(tipo_lentes IN ('gafas', 'contacto', 'ambos', 'ninguno')),
  desde_cuando TEXT,
  
  -- Antecedentes familiares oftalmológicos
  fam_estrabismo INTEGER DEFAULT 0,
  fam_ametropias INTEGER DEFAULT 0,
  fam_cataratas_congenitas INTEGER DEFAULT 0,
  fam_glaucoma INTEGER DEFAULT 0,
  fam_enfermedades_retinianas INTEGER DEFAULT 0,
  
  notas TEXT,
  fecha_creacion DATETIME DEFAULT CURRENT_TIMESTAMP,
  fecha_modificacion DATETIME DEFAULT CURRENT_TIMESTAMP,
  
  FOREIGN KEY (paciente_id) REFERENCES pacientes(id)
);

-- Tabla de medicamentos y alergias
CREATE TABLE IF NOT EXISTS medicamentos_alergias (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  paciente_id INTEGER NOT NULL,
  tipo TEXT CHECK(tipo IN ('medicamento', 'alergia')),
  nombre TEXT NOT NULL,
  dosis TEXT,
  frecuencia TEXT,
  via_administracion TEXT,
  fecha_inicio DATE,
  fecha_fin DATE,
  activo INTEGER DEFAULT 1,
  reaccion_adversa TEXT,
  gravedad TEXT CHECK(gravedad IN ('leve', 'moderada', 'grave', 'muy_grave')),
  notas TEXT,
  fecha_registro DATETIME DEFAULT CURRENT_TIMESTAMP,
  
  FOREIGN KEY (paciente_id) REFERENCES pacientes(id)
);

-- ========================================
-- MÓDULO DE EXÁMENES OFTALMOLÓGICOS
-- ========================================

-- Tabla de exámenes oftalmológicos completos
CREATE TABLE IF NOT EXISTS examenes_oftalmologicos (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  consulta_id INTEGER NOT NULL,
  paciente_id INTEGER NOT NULL,
  fecha_examen DATETIME DEFAULT CURRENT_TIMESTAMP,
  
  -- Agudeza Visual OD (Ojo Derecho)
  av_od_lejana_sc TEXT,
  av_od_lejana_cc TEXT,
  av_od_cercana_sc TEXT,
  av_od_cercana_cc TEXT,
  av_od_estenopeico TEXT,
  
  -- Agudeza Visual OI (Ojo Izquierdo)
  av_oi_lejana_sc TEXT,
  av_oi_lejana_cc TEXT,
  av_oi_cercana_sc TEXT,
  av_oi_cercana_cc TEXT,
  av_oi_estenopeico TEXT,
  
  -- Refracción OD
  ref_od_esfera REAL,
  ref_od_cilindro REAL,
  ref_od_eje INTEGER,
  ref_od_adicion REAL,
  ref_od_dp REAL,
  ref_od_altura REAL,
  
  -- Refracción OI
  ref_oi_esfera REAL,
  ref_oi_cilindro REAL,
  ref_oi_eje INTEGER,
  ref_oi_adicion REAL,
  ref_oi_dp REAL,
  ref_oi_altura REAL,
  
  -- Tipo de refracción
  tipo_refraccion TEXT CHECK(tipo_refraccion IN ('objetiva', 'subjetiva', 'cicloplejica')),
  
  -- Queratometría OD
  quera_od_k1 REAL,
  quera_od_k2 REAL,
  quera_od_eje_curvo INTEGER,
  quera_od_eje_plano INTEGER,
  quera_od_astigmatismo REAL,
  
  -- Queratometría OI
  quera_oi_k1 REAL,
  quera_oi_k2 REAL,
  quera_oi_eje_curvo INTEGER,
  quera_oi_eje_plano INTEGER,
  quera_oi_astigmatismo REAL,
  
  -- Tonometría (Presión Intraocular)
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

-- Tabla de biomicroscopía (lámpara de hendidura)
CREATE TABLE IF NOT EXISTS biomicroscopia (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  examen_id INTEGER NOT NULL,
  
  -- Segmento Anterior OD
  od_parpados TEXT,
  od_conjuntiva TEXT,
  od_cornea TEXT,
  od_camara_anterior TEXT,
  od_iris TEXT,
  od_cristalino TEXT,
  
  -- Segmento Anterior OI
  oi_parpados TEXT,
  oi_conjuntiva TEXT,
  oi_cornea TEXT,
  oi_camara_anterior TEXT,
  oi_iris TEXT,
  oi_cristalino TEXT,
  
  notas TEXT,
  fecha_examen DATETIME DEFAULT CURRENT_TIMESTAMP,
  
  FOREIGN KEY (examen_id) REFERENCES examenes_oftalmologicos(id)
);

-- Tabla de oftalmoscopía (fondo de ojo)
CREATE TABLE IF NOT EXISTS oftalmoscopia (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  examen_id INTEGER NOT NULL,
  
  -- Fondo de Ojo OD
  od_disco_optico TEXT,
  od_excavacion TEXT,
  od_relacion_copa_disco TEXT,
  od_macula TEXT,
  od_vasos_retinianos TEXT,
  od_retina_periferica TEXT,
  od_vitreo TEXT,
  
  -- Fondo de Ojo OI
  oi_disco_optico TEXT,
  oi_excavacion TEXT,
  oi_relacion_copa_disco TEXT,
  oi_macula TEXT,
  oi_vasos_retinianos TEXT,
  oi_retina_periferica TEXT,
  oi_vitreo TEXT,
  
  notas TEXT,
  fecha_examen DATETIME DEFAULT CURRENT_TIMESTAMP,
  
  FOREIGN KEY (examen_id) REFERENCES examenes_oftalmologicos(id)
);

-- Tabla de pruebas adicionales
CREATE TABLE IF NOT EXISTS pruebas_adicionales (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  paciente_id INTEGER NOT NULL,
  consulta_id INTEGER,
  tipo_prueba TEXT NOT NULL CHECK(tipo_prueba IN ('campimetria', 'topografia', 'oct', 'paquimetria', 'angiografia', 'cover_test', 'motilidad', 'vision_colores')),
  resultado TEXT,
  archivo_url TEXT,
  notas TEXT,
  fecha_prueba DATETIME DEFAULT CURRENT_TIMESTAMP,
  realizado_por_id INTEGER,
  
  FOREIGN KEY (paciente_id) REFERENCES pacientes(id),
  FOREIGN KEY (consulta_id) REFERENCES consultas(id),
  FOREIGN KEY (realizado_por_id) REFERENCES usuarios(id)
);

-- ========================================
-- MÓDULO DE CONTACTOLOGÍA
-- ========================================

-- Tabla de adaptación de lentes de contacto
CREATE TABLE IF NOT EXISTS lentes_contacto (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  paciente_id INTEGER NOT NULL,
  fecha_adaptacion DATETIME DEFAULT CURRENT_TIMESTAMP,
  
  -- Lente OD
  od_tipo TEXT CHECK(od_tipo IN ('blanda', 'rigida', 'gas_permeable')),
  od_material TEXT,
  od_marca TEXT,
  od_modelo TEXT,
  od_radio_base REAL,
  od_diametro REAL,
  od_poder REAL,
  od_cilindro REAL,
  od_eje INTEGER,
  
  -- Lente OI
  oi_tipo TEXT CHECK(oi_tipo IN ('blanda', 'rigida', 'gas_permeable')),
  oi_material TEXT,
  oi_marca TEXT,
  oi_modelo TEXT,
  oi_radio_base REAL,
  oi_diametro REAL,
  oi_poder REAL,
  oi_cilindro REAL,
  oi_eje INTEGER,
  
  -- Protocolo
  protocolo_limpieza TEXT,
  horas_uso_diario INTEGER,
  frecuencia_reemplazo TEXT,
  complicaciones TEXT,
  
  activo INTEGER DEFAULT 1,
  notas TEXT,
  adaptado_por_id INTEGER,
  
  FOREIGN KEY (paciente_id) REFERENCES pacientes(id),
  FOREIGN KEY (adaptado_por_id) REFERENCES usuarios(id)
);

-- ========================================
-- MÓDULO DE DIAGNÓSTICOS Y TRATAMIENTOS
-- ========================================

-- Tabla de diagnósticos
CREATE TABLE IF NOT EXISTS diagnosticos (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  consulta_id INTEGER NOT NULL,
  codigo_cie10 TEXT,
  nombre_diagnostico TEXT NOT NULL,
  tipo TEXT CHECK(tipo IN ('principal', 'secundario', 'diferencial')),
  gravedad TEXT CHECK(gravedad IN ('leve', 'moderada', 'grave')),
  lateralidad TEXT CHECK(lateralidad IN ('OD', 'OI', 'AO')),
  descripcion TEXT,
  fecha_diagnostico DATETIME DEFAULT CURRENT_TIMESTAMP,
  
  FOREIGN KEY (consulta_id) REFERENCES consultas(id)
);

-- Tabla de planes de tratamiento
CREATE TABLE IF NOT EXISTS tratamientos (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  consulta_id INTEGER NOT NULL,
  paciente_id INTEGER NOT NULL,
  tipo_tratamiento TEXT CHECK(tipo_tratamiento IN ('farmacologico', 'optico', 'terapia_visual', 'cirugia', 'recomendaciones')),
  descripcion TEXT NOT NULL,
  medicamento TEXT,
  dosis TEXT,
  frecuencia TEXT,
  duracion TEXT,
  fecha_inicio DATE,
  fecha_fin DATE,
  estado TEXT DEFAULT 'activo' CHECK(estado IN ('activo', 'completado', 'suspendido')),
  notas TEXT,
  prescrito_por_id INTEGER,
  fecha_prescripcion DATETIME DEFAULT CURRENT_TIMESTAMP,
  
  FOREIGN KEY (consulta_id) REFERENCES consultas(id),
  FOREIGN KEY (paciente_id) REFERENCES pacientes(id),
  FOREIGN KEY (prescrito_por_id) REFERENCES usuarios(id)
);

-- Tabla de prescripciones ópticas
CREATE TABLE IF NOT EXISTS prescripciones_opticas (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  consulta_id INTEGER NOT NULL,
  paciente_id INTEGER NOT NULL,
  fecha_prescripcion DATETIME DEFAULT CURRENT_TIMESTAMP,
  
  -- OD
  od_esfera REAL,
  od_cilindro REAL,
  od_eje INTEGER,
  od_adicion REAL,
  od_prisma REAL,
  od_base TEXT,
  
  -- OI
  oi_esfera REAL,
  oi_cilindro REAL,
  oi_eje INTEGER,
  oi_adicion REAL,
  oi_prisma REAL,
  oi_base TEXT,
  
  -- Detalles
  dp REAL,
  tipo_lente TEXT CHECK(tipo_lente IN ('monofocal', 'bifocal', 'progresivo')),
  material_recomendado TEXT,
  tratamientos_recomendados TEXT,
  uso_recomendado TEXT,
  
  notas TEXT,
  prescrito_por_id INTEGER,
  vigencia_meses INTEGER DEFAULT 12,
  
  FOREIGN KEY (consulta_id) REFERENCES consultas(id),
  FOREIGN KEY (paciente_id) REFERENCES pacientes(id),
  FOREIGN KEY (prescrito_por_id) REFERENCES usuarios(id)
);

-- ========================================
-- ÍNDICES PARA OPTIMIZACIÓN
-- ========================================

CREATE INDEX IF NOT EXISTS idx_pacientes_nombre ON pacientes(nombre, apellido_paterno);
CREATE INDEX IF NOT EXISTS idx_pacientes_identificacion ON pacientes(identificacion);
CREATE INDEX IF NOT EXISTS idx_pacientes_codigo ON pacientes(codigo_paciente);
CREATE INDEX IF NOT EXISTS idx_consultas_paciente ON consultas(paciente_id);
CREATE INDEX IF NOT EXISTS idx_consultas_fecha ON consultas(fecha_consulta);
CREATE INDEX IF NOT EXISTS idx_examenes_paciente ON examenes_oftalmologicos(paciente_id);
CREATE INDEX IF NOT EXISTS idx_diagnosticos_consulta ON diagnosticos(consulta_id);
CREATE INDEX IF NOT EXISTS idx_tratamientos_paciente ON tratamientos(paciente_id);
CREATE INDEX IF NOT EXISTS idx_auditoria_usuario ON auditoria(usuario_id);
CREATE INDEX IF NOT EXISTS idx_auditoria_fecha ON auditoria(fecha);
