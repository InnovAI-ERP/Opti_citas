-- =====================================================
-- OPTI - Datos Iniciales
-- =====================================================

-- Usuario administrador por defecto
-- Username: admin
-- Password: admin123 (cambiar después del primer login)
INSERT OR IGNORE INTO usuarios (username, password_hash, nombre_completo, email, rol, activo) 
VALUES ('admin', '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', 'Administrador Sistema', 'admin@opti.com', 'administrador', 1);

-- Tipos de citas predefinidos
INSERT OR IGNORE INTO tipos_citas (nombre, duracion_minutos, color_hex, descripcion) VALUES
('Consulta General', 30, '#3B82F6', 'Consulta oftalmológica general'),
('Primera Consulta', 45, '#10B981', 'Primera consulta completa con historia clínica'),
('Control/Seguimiento', 20, '#F59E0B', 'Consulta de control o seguimiento'),
('Examen de Refracción', 30, '#8B5CF6', 'Examen completo de refracción'),
('Adaptación Lentes de Contacto', 40, '#EF4444', 'Adaptación y entrenamiento de lentes de contacto'),
('Urgencia', 15, '#DC2626', 'Consulta de urgencia oftalmológica'),
('Exámenes Especiales', 60, '#6366F1', 'Campimetría, OCT, topografía, etc.');

-- Categorías de productos
INSERT OR IGNORE INTO categorias_productos (nombre, descripcion) VALUES
('Monturas', 'Monturas oftálmicas y de sol'),
('Lentes Oftálmicos', 'Lentes correctivos'),
('Lentes de Contacto', 'Lentes de contacto blandas y rígidas'),
('Accesorios', 'Estuches, paños, cordones, etc.'),
('Soluciones', 'Soluciones de limpieza y mantenimiento'),
('Medicamentos', 'Colirios y medicamentos oftálmicos');

-- Subcategorías de monturas
INSERT OR IGNORE INTO categorias_productos (nombre, descripcion, categoria_padre_id) VALUES
('Monturas Ópticas', 'Monturas para uso diario', 1),
('Monturas de Sol', 'Lentes de sol', 1),
('Monturas Deportivas', 'Monturas para deportes', 1),
('Monturas Infantiles', 'Monturas para niños', 1);

-- Subcategorías de lentes
INSERT OR IGNORE INTO categorias_productos (nombre, descripcion, categoria_padre_id) VALUES
('Monofocales', 'Lentes de visión simple', 2),
('Bifocales', 'Lentes bifocales', 2),
('Progresivos', 'Lentes progresivos o multifocales', 2),
('Lentes de Sol', 'Lentes solares correctivos', 2);

-- Productos de ejemplo
INSERT OR IGNORE INTO productos (codigo, nombre, descripcion, categoria_id, tipo_producto, marca, precio_venta, stock_actual) VALUES
('MONT-001', 'Montura Metálica Clásica', 'Montura metálica unisex', 7, 'montura', 'OptiVision', 50.00, 10),
('MONT-002', 'Montura Acetato Premium', 'Montura de acetato italiano', 7, 'montura', 'LuxFrame', 75.00, 8),
('LENT-001', 'Lente Monofocal CR-39', 'Lente monofocal índice 1.5', 10, 'lente_oftalmico', 'Essilor', 30.00, 50),
('LENT-002', 'Lente Progresivo Premium', 'Lente progresivo digital', 12, 'lente_oftalmico', 'Varilux', 150.00, 20),
('LC-001', 'Lentes de Contacto Mensuales', 'Lentes blandas uso mensual', 3, 'lente_contacto', 'Acuvue', 25.00, 30),
('ACC-001', 'Estuche Rígido', 'Estuche protector rígido', 4, 'accesorio', 'Generic', 5.00, 100),
('SOL-001', 'Solución Multipropósito 360ml', 'Solución para lentes de contacto', 5, 'accesorio', 'Opti-Free', 12.00, 40);

-- Configuración de horarios de trabajo de ejemplo para el administrador
INSERT OR IGNORE INTO horarios_trabajo (usuario_id, dia_semana, hora_inicio, hora_fin, consultorio) VALUES
(1, 1, '08:00', '17:00', 'Consultorio 1'),
(1, 2, '08:00', '17:00', 'Consultorio 1'),
(1, 3, '08:00', '17:00', 'Consultorio 1'),
(1, 4, '08:00', '17:00', 'Consultorio 1'),
(1, 5, '08:00', '17:00', 'Consultorio 1');
