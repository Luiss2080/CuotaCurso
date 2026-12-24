// Cada elemento es una migración. Para cambiar el esquema, agrega uno nuevo al final;
// nunca edites uno ya publicado. No hay `;` dentro de los textos (se parten por sentencia).
export const MIGRACIONES: string[] = [
  `CREATE TABLE grupos (id INTEGER PRIMARY KEY AUTOINCREMENT, nombre TEXT NOT NULL, cuota REAL NOT NULL DEFAULT 0, periodo TEXT NOT NULL DEFAULT 'mensual');
CREATE TABLE miembros (id INTEGER PRIMARY KEY AUTOINCREMENT, grupo_id INTEGER NOT NULL REFERENCES grupos(id) ON DELETE CASCADE, nombre TEXT NOT NULL, telefono TEXT);
CREATE TABLE cuotas (id INTEGER PRIMARY KEY AUTOINCREMENT, miembro_id INTEGER NOT NULL REFERENCES miembros(id) ON DELETE CASCADE, periodo TEXT NOT NULL, monto REAL NOT NULL, fecha TEXT, pagada INTEGER NOT NULL DEFAULT 0);
CREATE TABLE gastos (id INTEGER PRIMARY KEY AUTOINCREMENT, grupo_id INTEGER NOT NULL REFERENCES grupos(id) ON DELETE CASCADE, concepto TEXT NOT NULL, monto REAL NOT NULL, fecha TEXT NOT NULL);`,
  // v2 (propuesta). La tabla cuotas de la v1 era una cuota por miembro que ninguna pantalla llegó a usar: se
  // reemplaza por la colecta del grupo con monto por persona y vencimiento (HU-01), con sus pagos parciales
  // (RP-01) y el aviso programado (HU-05). Gastos con foto (HU-02), token por familia (HU-03), cuentas con rol,
  // avisos leídos, reclamos y ajustes (las cuentas van en su propia base).
  `DROP TABLE IF EXISTS cuotas;
CREATE TABLE IF NOT EXISTS cuotas (id INTEGER PRIMARY KEY AUTOINCREMENT, grupo_id INTEGER NOT NULL REFERENCES grupos(id) ON DELETE CASCADE, concepto TEXT NOT NULL, monto REAL NOT NULL, vence TEXT, aviso_id TEXT, nota TEXT, cerrada INTEGER NOT NULL DEFAULT 0, creado_en TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS pagos (id INTEGER PRIMARY KEY AUTOINCREMENT, cuota_id INTEGER NOT NULL REFERENCES cuotas(id) ON DELETE CASCADE, miembro_id INTEGER NOT NULL REFERENCES miembros(id) ON DELETE CASCADE, monto REAL NOT NULL, fecha TEXT NOT NULL, metodo TEXT NOT NULL DEFAULT 'efectivo', nota TEXT, registrado_por TEXT, creado_en TEXT NOT NULL);
ALTER TABLE grupos ADD COLUMN tipo TEXT NOT NULL DEFAULT 'curso';
ALTER TABLE grupos ADD COLUMN institucion TEXT;
ALTER TABLE grupos ADD COLUMN dias_aviso INTEGER NOT NULL DEFAULT 3;
ALTER TABLE grupos ADD COLUMN favorito INTEGER NOT NULL DEFAULT 0;
ALTER TABLE grupos ADD COLUMN nota TEXT;
ALTER TABLE grupos ADD COLUMN creado_en TEXT;
ALTER TABLE miembros ADD COLUMN alumno TEXT;
ALTER TABLE miembros ADD COLUMN token TEXT;
ALTER TABLE miembros ADD COLUMN activo INTEGER NOT NULL DEFAULT 1;
ALTER TABLE miembros ADD COLUMN nota TEXT;
ALTER TABLE miembros ADD COLUMN creado_en TEXT;
ALTER TABLE gastos ADD COLUMN foto_uri TEXT;
ALTER TABLE gastos ADD COLUMN categoria TEXT NOT NULL DEFAULT 'otros';
ALTER TABLE gastos ADD COLUMN cuota_id INTEGER REFERENCES cuotas(id) ON DELETE SET NULL;
ALTER TABLE gastos ADD COLUMN nota TEXT;
ALTER TABLE gastos ADD COLUMN registrado_por TEXT;
ALTER TABLE gastos ADD COLUMN creado_en TEXT;
CREATE TABLE IF NOT EXISTS ajustes (clave TEXT PRIMARY KEY, valor TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS avisos_leidos (clave TEXT PRIMARY KEY, leido_en TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS reclamos (id INTEGER PRIMARY KEY AUTOINCREMENT, tema TEXT NOT NULL, detalle TEXT NOT NULL, estado TEXT NOT NULL DEFAULT 'abierto', creado_en TEXT NOT NULL, actualizado_en TEXT NOT NULL, nota TEXT, autor TEXT);
CREATE UNIQUE INDEX IF NOT EXISTS idx_miembros_token ON miembros (token);
CREATE INDEX IF NOT EXISTS idx_miembros_grupo ON miembros (grupo_id);
CREATE INDEX IF NOT EXISTS idx_cuotas_grupo ON cuotas (grupo_id, vence);
CREATE INDEX IF NOT EXISTS idx_pagos_cuota ON pagos (cuota_id, miembro_id);
CREATE INDEX IF NOT EXISTS idx_pagos_miembro ON pagos (miembro_id, fecha);
CREATE INDEX IF NOT EXISTS idx_pagos_fecha ON pagos (fecha);
CREATE INDEX IF NOT EXISTS idx_gastos_grupo ON gastos (grupo_id, fecha)`,
];

/** Base de cuentas: usuarios con rol (la familia se enlaza a su ficha) y la sesión recordada. Cada tesorero
 * tiene su espacio (su propia base de datos); sus colaboradores y familias trabajan en la misma. */
export const MIGRACIONES_CUENTAS: string[] = [
  `CREATE TABLE usuarios (id INTEGER PRIMARY KEY AUTOINCREMENT, usuario TEXT NOT NULL UNIQUE COLLATE NOCASE, nombre TEXT NOT NULL, rol TEXT NOT NULL, espacio TEXT NOT NULL, miembro_id INTEGER, sal TEXT NOT NULL, clave_hash TEXT NOT NULL, activo INTEGER NOT NULL DEFAULT 1, avatar TEXT, creado_en TEXT NOT NULL);
CREATE TABLE sesion (clave TEXT PRIMARY KEY, valor TEXT NOT NULL)`,
];

/** Tablas de datos en orden de inserción (respaldo y restauración). Las cuentas no viajan en el respaldo. */
export const TABLAS = ['grupos', 'miembros', 'cuotas', 'pagos', 'gastos', 'ajustes', 'avisos_leidos', 'reclamos'] as const;
